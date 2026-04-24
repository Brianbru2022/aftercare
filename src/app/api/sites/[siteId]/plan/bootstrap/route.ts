import { NextRequest } from "next/server";
import { fail, ok } from "@/features/shared/api-response";
import { AppError } from "@/features/shared/errors";
import { buildFallbackSiteMapScene } from "@/features/sites/site-map-scene";
import { analyzeSitePlanWithAi } from "@/features/sites/site-plan-ai";
import { prisma } from "@/lib/prisma";

export async function POST(_: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  try {
    const { siteId } = await params;
    const site = await prisma.site.findUnique({
      where: { id: siteId },
      include: {
        plots: {
          orderBy: { plotNumber: "asc" },
          select: {
            id: true,
            plotNumber: true,
            isGeneralSitePlot: true,
          },
        },
      },
    });

    if (!site) {
      return fail(404, "NOT_FOUND", "Site not found.");
    }

    if (!site.planImagePath) {
      return fail(400, "NO_PLAN_IMAGE", "Upload a site plan image first.");
    }

    const { suggestions, scene, normalizePlotNumber } = await analyzeSitePlanWithAi({
      planImagePath: site.planImagePath,
      planImageMimeType: site.planImageMimeType,
      existingPlotNumbers: site.plots.filter((plot) => !plot.isGeneralSitePlot).map((plot) => plot.plotNumber),
    });

    if (suggestions.length === 0) {
      return fail(422, "NO_PLOTS_DETECTED", "The AI could not confidently detect plot numbers from this plan.");
    }

    const existingByNumber = new Map(
      site.plots.filter((plot) => !plot.isGeneralSitePlot).map((plot) => [normalizePlotNumber(plot.plotNumber), plot]),
    );

    const result = await prisma.$transaction(async (tx) => {
      const createdIds: string[] = [];
      const updatedIds: string[] = [];

      for (const suggestion of suggestions) {
        const normalized = normalizePlotNumber(suggestion.plotNumber);
        const existing = existingByNumber.get(normalized);

        if (existing) {
          await tx.plot.update({
            where: { id: existing.id },
            data: {
              planPosX: suggestion.planPosX,
              planPosY: suggestion.planPosY,
              houseType: suggestion.houseType,
              planStatus: suggestion.planStatus,
            },
          });
          updatedIds.push(existing.id);
          continue;
        }

        const created = await tx.plot.create({
          data: {
            site: { connect: { id: site.id } },
            plotNumber: suggestion.plotNumber,
            addressLine1: `${site.name} ${suggestion.plotNumber}`,
            plotStatus: "ACTIVE",
            completedFlag: false,
            isGeneralSitePlot: false,
            planPosX: suggestion.planPosX,
            planPosY: suggestion.planPosY,
            houseType: suggestion.houseType,
            planStatus: suggestion.planStatus,
          },
          select: { id: true },
        });
        createdIds.push(created.id);
      }

      const sceneToStore = scene.roads.length > 0 ? scene : buildFallbackSiteMapScene(suggestions);
      await tx.site.update({
        where: { id: site.id },
        data: {
          siteMapScene: sceneToStore,
          siteMapSceneVersion: { increment: 1 },
        },
      });

      return { createdIds, updatedIds };
    });

    return ok({
      createdPlots: result.createdIds.length,
      updatedPlots: result.updatedIds.length,
      suggestions: suggestions.length,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.status, error.code, error.message, error.details);
    }
    throw error;
  }
}

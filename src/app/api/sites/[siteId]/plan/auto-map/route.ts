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
          where: { isGeneralSitePlot: false },
          select: { id: true, plotNumber: true, houseType: true },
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
      existingPlotNumbers: site.plots.map((plot) => plot.plotNumber),
    });

    const sitePlotsByNumber = new Map(site.plots.map((plot) => [normalizePlotNumber(plot.plotNumber), plot]));
    const matchedSuggestions = suggestions
      .map((item) => {
        const match = sitePlotsByNumber.get(normalizePlotNumber(item.plotNumber));
        if (!match) {
          return null;
        }
        return {
          id: match.id,
          plotNumber: match.plotNumber,
          planPosX: item.planPosX,
          planPosY: item.planPosY,
          houseType: item.houseType,
          planStatus: item.planStatus,
        };
      })
      .filter(Boolean) as Array<{
        id: string;
        plotNumber: string;
        planPosX: number;
        planPosY: number;
        houseType: string | null;
        planStatus: "AVAILABLE" | "RESERVED_SOLD" | "FUTURE_RELEASE" | "UNKNOWN";
      }>;

    return ok({
      suggestedPlots: matchedSuggestions,
      updatedPlots: matchedSuggestions.length,
      suggestions: suggestions.length,
      unmatchedSuggestions: suggestions.filter((item) => !sitePlotsByNumber.has(normalizePlotNumber(item.plotNumber))).map((item) => item.plotNumber),
      scene: scene.roads.length > 0 ? scene : buildFallbackSiteMapScene(matchedSuggestions),
    });
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.status, error.code, error.message, error.details);
    }
    throw error;
  }
}

import { PlotPlanStatus, PlotStatus } from "@prisma/client";
import * as repo from "@/features/plots/plot.repository";

export async function getPlots(input: { search?: string; siteId?: string; completedFlag?: string }) {
  return repo.listPlots({
    ...(input.siteId ? { siteId: input.siteId } : {}),
    ...(input.completedFlag ? { completedFlag: input.completedFlag === "true" } : {}),
    ...(input.search
      ? {
          OR: [
            { plotNumber: { contains: input.search, mode: "insensitive" } },
            { addressLine1: { contains: input.search, mode: "insensitive" } },
            { postcode: { contains: input.search, mode: "insensitive" } },
          ],
        }
      : {}),
  });
}

export async function getPlot(id: string) {
  return repo.getPlotById(id);
}

export async function addPlot(input: {
  siteId: string;
  plotNumber: string;
  addressLine1: string;
  addressLine2?: string;
  town?: string;
  postcode?: string;
  propertyType?: string;
  bedrooms?: number;
  legalCompletionDate?: string;
  handoverDate?: string;
  plotStatus: PlotStatus;
  completedFlag: boolean;
  completionDate?: string;
}) {
  return repo.createPlot({
    plotNumber: input.plotNumber,
    addressLine1: input.addressLine1,
    addressLine2: input.addressLine2,
    town: input.town,
    postcode: input.postcode,
    propertyType: input.propertyType,
    bedrooms: input.bedrooms,
    legalCompletionDate: input.legalCompletionDate ? new Date(input.legalCompletionDate) : undefined,
    handoverDate: input.handoverDate ? new Date(input.handoverDate) : undefined,
    plotStatus: input.plotStatus,
    completedFlag: input.completedFlag,
    completionDate: input.completionDate ? new Date(input.completionDate) : undefined,
    site: { connect: { id: input.siteId } },
  });
}

export async function editPlot(
  id: string,
  input: {
    siteId?: string;
    plotNumber?: string;
    isGeneralSitePlot?: boolean;
    planPosX?: number;
    planPosY?: number;
    houseType?: string;
    clientName?: string;
    clientEmail?: string;
    clientPhone?: string;
    movedInDate?: string;
    planStatus?: PlotPlanStatus;
    addressLine1?: string;
    addressLine2?: string;
    town?: string;
    postcode?: string;
    propertyType?: string;
    bedrooms?: number;
    legalCompletionDate?: string;
    handoverDate?: string;
    plotStatus?: PlotStatus;
    completedFlag?: boolean;
    completionDate?: string;
  },
) {
  return repo.updatePlot(id, {
    ...(input.plotNumber !== undefined ? { plotNumber: input.plotNumber } : {}),
    ...(input.isGeneralSitePlot !== undefined ? { isGeneralSitePlot: input.isGeneralSitePlot } : {}),
    ...(input.planPosX !== undefined ? { planPosX: input.planPosX } : {}),
    ...(input.planPosY !== undefined ? { planPosY: input.planPosY } : {}),
    ...(input.houseType !== undefined ? { houseType: input.houseType || null } : {}),
    ...(input.clientName !== undefined ? { clientName: input.clientName || null } : {}),
    ...(input.clientEmail !== undefined ? { clientEmail: input.clientEmail || null } : {}),
    ...(input.clientPhone !== undefined ? { clientPhone: input.clientPhone || null } : {}),
    ...(input.movedInDate !== undefined ? { movedInDate: input.movedInDate ? new Date(input.movedInDate) : null } : {}),
    ...(input.planStatus !== undefined ? { planStatus: input.planStatus } : {}),
    ...(input.addressLine1 !== undefined ? { addressLine1: input.addressLine1 } : {}),
    ...(input.addressLine2 !== undefined ? { addressLine2: input.addressLine2 || null } : {}),
    ...(input.town !== undefined ? { town: input.town || null } : {}),
    ...(input.postcode !== undefined ? { postcode: input.postcode || null } : {}),
    ...(input.propertyType !== undefined ? { propertyType: input.propertyType || null } : {}),
    ...(input.bedrooms !== undefined ? { bedrooms: input.bedrooms } : {}),
    ...(input.legalCompletionDate !== undefined
      ? { legalCompletionDate: input.legalCompletionDate ? new Date(input.legalCompletionDate) : null }
      : {}),
    ...(input.handoverDate !== undefined ? { handoverDate: input.handoverDate ? new Date(input.handoverDate) : null } : {}),
    ...(input.plotStatus !== undefined ? { plotStatus: input.plotStatus } : {}),
    ...(input.completedFlag !== undefined ? { completedFlag: input.completedFlag } : {}),
    ...(input.completionDate !== undefined ? { completionDate: input.completionDate ? new Date(input.completionDate) : null } : {}),
    ...(input.siteId !== undefined ? { site: { connect: { id: input.siteId } } } : {}),
  });
}

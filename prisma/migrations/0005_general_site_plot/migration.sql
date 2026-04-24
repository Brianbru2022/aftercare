ALTER TABLE "Plot"
ADD COLUMN "isGeneralSitePlot" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Plot_isGeneralSitePlot_idx" ON "Plot"("isGeneralSitePlot");

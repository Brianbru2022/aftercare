"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { buildFallbackSiteMapScene, type SiteMapScene } from "@/features/sites/site-map-scene";
import { deriveSiteMapDefectState, siteMapDefectStateMeta, type SiteMapDefectState } from "@/features/sites/site-map-visuals";

type PlotPlanStatus = "AVAILABLE" | "RESERVED_SOLD" | "FUTURE_RELEASE" | "UNKNOWN";

type PlotCaseSummary = {
  id: string;
  caseReference: string;
  title: string;
  status: string;
  severity?: string | null;
  nextActionDueDate?: string | Date | null;
  lastActivityDate?: string | Date | null;
  ownerUser?: { name: string } | null;
};

type NativeMapPlot = {
  id: string;
  plotNumber: string;
  isGeneralSitePlot: boolean;
  planPosX: number | null;
  planPosY: number | null;
  houseType: string | null;
  planStatus: PlotPlanStatus;
  _count: { cases: number };
  cases: PlotCaseSummary[];
};

type PositionedPlot = NativeMapPlot & {
  displayX: number;
  displayY: number;
  defectState: SiteMapDefectState;
};

type HouseTypeTone = {
  fill: string;
  text: string;
  pill: string;
  shadow: string;
};

const houseTypeTones: HouseTypeTone[] = [
  { fill: "#5B4B2D", text: "#F9F4E8", pill: "bg-[#e7d9af] text-[#5b4b2d]", shadow: "rgba(91,75,45,0.28)" },
  { fill: "#4E6728", text: "#F4FBEA", pill: "bg-[#dcedb4] text-[#4e6728]", shadow: "rgba(78,103,40,0.28)" },
  { fill: "#9A4B12", text: "#FFF4E8", pill: "bg-[#f3c7a1] text-[#9a4b12]", shadow: "rgba(154,75,18,0.28)" },
  { fill: "#9C2D31", text: "#FFF2F3", pill: "bg-[#f2c1c4] text-[#9c2d31]", shadow: "rgba(156,45,49,0.28)" },
  { fill: "#3B6170", text: "#EEF8FB", pill: "bg-[#c3dde4] text-[#3b6170]", shadow: "rgba(59,97,112,0.28)" },
  { fill: "#56458A", text: "#F2EEFF", pill: "bg-[#d3cbf0] text-[#56458a]", shadow: "rgba(86,69,138,0.28)" },
  { fill: "#1C5A8B", text: "#EFF7FF", pill: "bg-[#c2dcf5] text-[#1c5a8b]", shadow: "rgba(28,90,139,0.28)" },
  { fill: "#325D5A", text: "#ECFAF7", pill: "bg-[#c4dfd8] text-[#325d5a]", shadow: "rgba(50,93,90,0.28)" },
];

const planStatusMeta: Record<PlotPlanStatus, { label: string; dotClass: string }> = {
  AVAILABLE: { label: "Available", dotClass: "bg-[rgba(29,160,94,0.95)]" },
  RESERVED_SOLD: { label: "Reserved / Sold", dotClass: "bg-[rgba(228,54,58,0.95)]" },
  FUTURE_RELEASE: { label: "Future release", dotClass: "bg-[rgba(31,102,198,0.95)]" },
  UNKNOWN: { label: "Unknown", dotClass: "bg-[rgba(148,163,184,0.82)]" },
};

function buildHouseTypePalette(plots: NativeMapPlot[]) {
  const entries = Array.from(new Set(plots.map((plot) => plot.houseType?.trim()).filter(Boolean))) as string[];
  const sorted = entries.sort((left, right) => left.localeCompare(right, undefined, { sensitivity: "base" }));
  return new Map(sorted.map((houseType, index) => [houseType, houseTypeTones[index % houseTypeTones.length]]));
}

function sortPlots(plots: NativeMapPlot[]) {
  return plots
    .slice()
    .sort((left, right) => left.plotNumber.localeCompare(right.plotNumber, undefined, { numeric: true, sensitivity: "base" }));
}

function buildPositionedPlots(plots: NativeMapPlot[]) {
  return sortPlots(plots)
    .filter((plot) => !plot.isGeneralSitePlot && plot.planPosX !== null && plot.planPosY !== null)
    .map((plot) => ({
      ...plot,
      displayX: Number(plot.planPosX!.toFixed(2)),
      displayY: Number(plot.planPosY!.toFixed(2)),
      defectState: deriveSiteMapDefectState(plot.cases),
    }));
}

function getTooltipSummary(plot: PositionedPlot) {
  const openCases = plot.cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED");
  return {
    totalCases: plot.cases.length,
    openCases: openCases.length,
    planStatusLabel: planStatusMeta[plot.planStatus].label,
  };
}

export function SiteNativeMap({
  siteId,
  siteName,
  siteMapScene,
  plots,
}: {
  siteId: string;
  siteName: string;
  siteMapScene?: SiteMapScene | null;
  plots: NativeMapPlot[];
}) {
  const [defectFilter, setDefectFilter] = useState<SiteMapDefectState | null>(null);
  const [houseTypeFilter, setHouseTypeFilter] = useState<string | null>(null);
  const [planStatusFilter, setPlanStatusFilter] = useState<PlotPlanStatus | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [savingMap, setSavingMap] = useState(false);
  const [mapMessage, setMapMessage] = useState<string | null>(null);
  const [draftPositions, setDraftPositions] = useState<Record<string, { displayX: number; displayY: number }>>({});
  const draggingPlotIdRef = useRef<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const generalSitePlot = plots.find((plot) => plot.isGeneralSitePlot);
  const positionedPlots = useMemo(() => buildPositionedPlots(plots), [plots]);
  const houseTypePalette = useMemo(() => buildHouseTypePalette(positionedPlots), [positionedPlots]);
  const scene = useMemo(() => siteMapScene ?? buildFallbackSiteMapScene(positionedPlots), [positionedPlots, siteMapScene]);

  const editablePlots = useMemo(
    () =>
      positionedPlots.map((plot) => ({
        ...plot,
        displayX: draftPositions[plot.id]?.displayX ?? plot.displayX,
        displayY: draftPositions[plot.id]?.displayY ?? plot.displayY,
      })),
    [draftPositions, positionedPlots],
  );

  const visiblePlots = useMemo(
    () =>
      editablePlots.filter((plot) => {
        if (defectFilter && plot.defectState !== defectFilter) {
          return false;
        }
        if (houseTypeFilter && plot.houseType !== houseTypeFilter) {
          return false;
        }
        if (planStatusFilter && plot.planStatus !== planStatusFilter) {
          return false;
        }
        return true;
      }),
    [defectFilter, editablePlots, houseTypeFilter, planStatusFilter],
  );

  const totalOpenCases = positionedPlots.reduce(
    (total, plot) => total + plot.cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED").length,
    0,
  ) + (generalSitePlot?.cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED").length ?? 0);
  const defectLegend = (Object.entries(siteMapDefectStateMeta) as Array<[SiteMapDefectState, (typeof siteMapDefectStateMeta)[SiteMapDefectState]]>).map(
    ([key, meta]) => ({ key, ...meta }),
  );
  const houseTypeLegend = Array.from(houseTypePalette.entries()).map(([houseType, tone]) => ({ houseType, tone }));
  const planStatusLegend = (Object.entries(planStatusMeta) as Array<[PlotPlanStatus, (typeof planStatusMeta)[PlotPlanStatus]]>).map(([key, meta]) => ({
    key,
    ...meta,
  }));

  function resetFilters() {
    setDefectFilter(null);
    setHouseTypeFilter(null);
    setPlanStatusFilter(null);
  }

  function beginEditMode() {
    const nextDraftPositions = Object.fromEntries(positionedPlots.map((plot) => [plot.id, { displayX: plot.displayX, displayY: plot.displayY }]));
    setDraftPositions(nextDraftPositions);
    setEditMode(true);
    setMapMessage("Edit mode is active. Drag plot markers until they sit on the correct homes, then save.");
  }

  function cancelEditMode() {
    draggingPlotIdRef.current = null;
    setDraftPositions({});
    setEditMode(false);
    setMapMessage(null);
  }

  function updateDraftPosition(plotId: string, displayX: number, displayY: number) {
    setDraftPositions((current) => ({
      ...current,
      [plotId]: {
        displayX: Number(Math.max(0, Math.min(100, displayX)).toFixed(2)),
        displayY: Number(Math.max(0, Math.min(100, displayY)).toFixed(2)),
      },
    }));
  }

  function startDragging(plotId: string) {
    if (!editMode) {
      return;
    }
    draggingPlotIdRef.current = plotId;
  }

  function stopDragging() {
    draggingPlotIdRef.current = null;
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!editMode || !draggingPlotIdRef.current || !stageRef.current) {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const displayX = ((event.clientX - rect.left) / rect.width) * 100;
    const displayY = ((event.clientY - rect.top) / rect.height) * 100;
    updateDraftPosition(draggingPlotIdRef.current, displayX, displayY);
  }

  async function saveEditedMap() {
    setSavingMap(true);
    setMapMessage(null);

    const payload = editablePlots.map((plot) => ({
      id: plot.id,
      planPosX: plot.displayX,
      planPosY: plot.displayY,
      houseType: plot.houseType ?? null,
      planStatus: plot.planStatus,
    }));

    const response = await fetch(`/api/sites/${siteId}/plan/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plots: payload, scene }),
    });

    setSavingMap(false);

    if (response.ok) {
      setEditMode(false);
      setDraftPositions({});
      setMapMessage("Interactive map positions saved.");
      window.location.reload();
      return;
    }

    setMapMessage("Unable to save the interactive map changes.");
  }

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Development map</Badge>
            <h2 className="text-xl font-semibold tracking-[-0.03em]">Interactive site workspace</h2>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted-foreground)]">
            The live map uses a clean CGI-style scene with true road context. House type is the solid marker fill, and the outer band tracks live aftercare status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {editMode ? (
            <>
              <Button variant="secondary" onClick={() => void saveEditedMap()} disabled={savingMap}>
                {savingMap ? "Saving..." : "Save map"}
              </Button>
              <Button variant="ghost" onClick={cancelEditMode}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={beginEditMode} disabled={positionedPlots.length === 0}>
              Edit live map
            </Button>
          )}
          {generalSitePlot ? (
            <Link href={`/cases/new?plotId=${generalSitePlot.id}`}>
              <Button>Log general site snagging</Button>
            </Link>
          ) : null}
        </div>
      </div>
      {mapMessage ? <p className="text-sm text-[var(--muted-foreground)]">{mapMessage}</p> : null}

      <div className="grid gap-5 xl:grid-cols-[0.32fr_0.68fr]">
        <div className="space-y-4">
          <div className="rounded-[22px] border border-white/35 bg-white/40 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Coverage</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <div className="rounded-[18px] border border-white/40 bg-white/50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Mapped plots</p>
                <p className="mt-2 text-2xl font-semibold">{positionedPlots.length}</p>
              </div>
              <div className="rounded-[18px] border border-white/40 bg-white/50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Visible now</p>
                <p className="mt-2 text-2xl font-semibold">{visiblePlots.length}</p>
              </div>
              <div className="rounded-[18px] border border-white/40 bg-white/50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Open defects</p>
                <p className="mt-2 text-2xl font-semibold">{totalOpenCases}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[22px] border border-white/35 bg-white/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Defect status</h3>
              {(defectFilter || houseTypeFilter || planStatusFilter) ? (
                <button type="button" className="text-xs font-semibold text-[var(--muted-foreground)]" onClick={resetFilters}>
                  Reset filters
                </button>
              ) : null}
            </div>
            <div className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
              {defectLegend.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setDefectFilter((current) => (current === item.key ? null : item.key))}
                  className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2 text-left transition-colors ${defectFilter === item.key ? "bg-white/72" : "hover:bg-white/42"}`}
                >
                  <span className={`h-3.5 w-3.5 rounded-full ${item.dotClass}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {houseTypeLegend.length > 0 ? (
            <div className="rounded-[22px] border border-white/35 bg-white/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">House types</h3>
                {houseTypeFilter ? (
                  <button type="button" className="text-xs font-semibold text-[var(--muted-foreground)]" onClick={() => setHouseTypeFilter(null)}>
                    Clear
                  </button>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {houseTypeLegend.map((item) => (
                  <button
                    key={item.houseType}
                    type="button"
                    onClick={() => setHouseTypeFilter((current) => (current === item.houseType ? null : item.houseType))}
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] ${item.tone.pill} ${houseTypeFilter === item.houseType ? "ring-2 ring-[rgba(15,23,35,0.18)]" : ""}`}
                  >
                    {item.houseType}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-[22px] border border-white/35 bg-white/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Plan status</h3>
              {planStatusFilter ? (
                <button type="button" className="text-xs font-semibold text-[var(--muted-foreground)]" onClick={() => setPlanStatusFilter(null)}>
                  Clear
                </button>
              ) : null}
            </div>
            <div className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
              {planStatusLegend.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setPlanStatusFilter((current) => (current === item.key ? null : item.key))}
                  className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2 text-left transition-colors ${planStatusFilter === item.key ? "bg-white/72" : "hover:bg-white/42"}`}
                >
                  <span className={`h-3.5 w-3.5 rounded-full ${item.dotClass}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {generalSitePlot ? (
            <div className="rounded-[22px] border border-white/35 bg-white/40 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">General site snagging</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                {generalSitePlot.cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED").length} open defect
                {generalSitePlot.cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED").length === 1 ? "" : "s"} not linked to a single plot.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href={`/cases/new?plotId=${generalSitePlot.id}`}>
                  <Button variant="secondary">Add site-wide defect</Button>
                </Link>
                <Link href={`/plots/${generalSitePlot.id}`}>
                  <Button variant="ghost">Open snagging area</Button>
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div className="rounded-[28px] border border-white/40 bg-[linear-gradient(180deg,rgba(237,245,236,0.95)_0%,rgba(221,237,230,0.95)_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
          {visiblePlots.length === 0 ? (
            <div className="flex min-h-[560px] items-center justify-center rounded-[22px] border border-dashed border-white/55 bg-white/38 px-8 text-center text-sm leading-6 text-[var(--muted-foreground)]">
              No plots match the current filter selection.
            </div>
          ) : (
            <div
              ref={stageRef}
              className={`relative min-h-[560px] overflow-hidden rounded-[22px] border border-white/45 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.55),transparent_28%),linear-gradient(180deg,rgba(241,247,238,0.98)_0%,rgba(221,235,228,0.98)_100%)] ${editMode ? "cursor-grab" : ""}`}
              onPointerMove={handlePointerMove}
              onPointerUp={stopDragging}
              onPointerLeave={stopDragging}
            >
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:42px_42px] opacity-40" />
              <div className="absolute inset-[3.5%] rounded-[22px] border border-[rgba(255,255,255,0.42)] bg-[linear-gradient(180deg,rgba(214,231,215,0.16),rgba(255,255,255,0.08))]" />

              {scene.roads.map((road) => (
                <div
                  key={road.id}
                  className="absolute border border-[rgba(138,120,98,0.22)] bg-[linear-gradient(180deg,rgba(199,186,168,0.92)_0%,rgba(180,166,148,0.96)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_10px_30px_rgba(74,61,50,0.08)]"
                  style={{
                    left: `${road.x - road.width / 2}%`,
                    top: `${road.y - road.height / 2}%`,
                    width: `${road.width}%`,
                    height: `${road.height}%`,
                    borderRadius: `${road.radius}vw`,
                    transform: `rotate(${road.rotation}deg)`,
                    transformOrigin: "center",
                  }}
                />
              ))}

              {visiblePlots.map((plot) => {
                const houseTypeTone = houseTypePalette.get(plot.houseType ?? "") ?? {
                  fill: "#2E5A78",
                  text: "#F4FBFF",
                  pill: "bg-[#c6dff0] text-[#2e5a78]",
                  shadow: "rgba(46,90,120,0.28)",
                };
                const defectMeta = siteMapDefectStateMeta[plot.defectState];
                const tooltip = getTooltipSummary(plot);

                const marker = (
                  <>
                    {defectMeta.pulseClass ? (
                      <span className={`absolute inset-0 rounded-full animate-ping ${defectMeta.pulseClass}`} />
                    ) : null}
                    <span className={`relative inline-flex rounded-full p-[5px] ring-[3px] ${defectMeta.ringClass} bg-white/55 shadow-[0_18px_25px_rgba(15,23,35,0.14)]`}>
                      <span
                        className="inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-[12px] font-bold tracking-[0.01em]"
                        style={{
                          backgroundColor: houseTypeTone.fill,
                          color: houseTypeTone.text,
                          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 10px 18px ${houseTypeTone.shadow}`,
                        }}
                      >
                        {plot.plotNumber}
                      </span>
                    </span>
                    <span className="pointer-events-none absolute left-1/2 top-[calc(100%+10px)] z-20 hidden min-w-[170px] -translate-x-1/2 rounded-[16px] border border-white/55 bg-[rgba(255,255,255,0.94)] px-3 py-2 text-left text-[11px] leading-5 text-[var(--foreground)] shadow-[0_18px_30px_rgba(15,23,35,0.16)] group-hover:block">
                      <strong className="block text-xs">{plot.plotNumber}</strong>
                      <span className="block text-[var(--muted-foreground)]">{plot.houseType ?? "House type not set"}</span>
                      <span className="block text-[var(--muted-foreground)]">{tooltip.openCases} open defects</span>
                      <span className="block text-[var(--muted-foreground)]">Plan status: {tooltip.planStatusLabel}</span>
                    </span>
                  </>
                );

                return editMode ? (
                  <button
                    key={plot.id}
                    type="button"
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${plot.displayX}%`, top: `${plot.displayY}%` }}
                    onPointerDown={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      startDragging(plot.id);
                    }}
                  >
                    {marker}
                  </button>
                ) : (
                  <Link
                    key={plot.id}
                    href={`/plots/${plot.id}`}
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${plot.displayX}%`, top: `${plot.displayY}%` }}
                  >
                    {marker}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ClipboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { assistPlotAlignment } from "@/features/sites/plot-alignment";
import { buildFallbackSiteMapScene, type SiteMapScene } from "@/features/sites/site-map-scene";

type PlanPlot = {
  id: string;
  plotNumber: string;
  isGeneralSitePlot: boolean;
  planPosX: number | null;
  planPosY: number | null;
  houseType: string | null;
  planStatus: "AVAILABLE" | "RESERVED_SOLD" | "FUTURE_RELEASE" | "UNKNOWN";
};

export function SitePlanEditor({
  siteId,
  siteName,
  initialImagePath,
  initialScene,
  plots,
  autoRunOnLoad = false,
}: {
  siteId: string;
  siteName: string;
  initialImagePath?: string | null;
  initialScene?: SiteMapScene | null;
  plots: PlanPlot[];
  autoRunOnLoad?: boolean;
}) {
  const [imagePath, setImagePath] = useState(initialImagePath ?? "");
  const [uploading, setUploading] = useState(false);
  const [autoMapping, setAutoMapping] = useState(false);
  const [regeneratingScene, setRegeneratingScene] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [unmatchedSuggestions, setUnmatchedSuggestions] = useState<string[]>([]);
  const [draftMode, setDraftMode] = useState(false);
  const [selectedPlotId, setSelectedPlotId] = useState(plots.find((plot) => !plot.isGeneralSitePlot)?.id ?? plots[0]?.id ?? "");
  const [selectedRoadId, setSelectedRoadId] = useState(initialScene?.roads[0]?.id ?? "");
  const [houseType, setHouseType] = useState(plots.find((plot) => plot.id === selectedPlotId)?.houseType ?? "");
  const [markers, setMarkers] = useState(plots);
  const [draftScene, setDraftScene] = useState<SiteMapScene>(initialScene ?? buildFallbackSiteMapScene(plots));
  const [previousDraftScene, setPreviousDraftScene] = useState<SiteMapScene | null>(null);
  const [manualPlotNumber, setManualPlotNumber] = useState("");
  const [manualHouseType, setManualHouseType] = useState("");
  const [addingManualPlot, setAddingManualPlot] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const draggingPlotIdRef = useRef<string | null>(null);
  const draggingRoadIdRef = useRef<string | null>(null);
  const pointerOffsetRef = useRef<{ x: number; y: number } | null>(null);

  const selectablePlots = useMemo(
    () =>
      markers
        .filter((plot) => !plot.isGeneralSitePlot)
        .sort((left, right) => left.plotNumber.localeCompare(right.plotNumber, undefined, { numeric: true, sensitivity: "base" })),
    [markers],
  );

  const selectedPlot = markers.find((plot) => plot.id === selectedPlotId) ?? selectablePlots[0];
  const selectedRoad = draftScene.roads.find((road) => road.id === selectedRoadId) ?? null;

  function formatRoadLabel(roadId: string) {
    return roadId
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setStatusMessage(null);
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`/api/sites/${siteId}/plan`, {
      method: "POST",
      body: formData,
    });

    setUploading(false);

    if (response.ok) {
      const payload = (await response.json()) as { data: { planImagePath?: string | null } };
      setImagePath(payload.data.planImagePath ?? "");
      setStatusMessage("Source plan uploaded. You can now run AI mapping or add plots manually.");
    }
  }

  const autoMap = useCallback(async () => {
    setAutoMapping(true);
    setStatusMessage(null);
    const response = await fetch(`/api/sites/${siteId}/plan/auto-map`, {
      method: "POST",
    });
    setAutoMapping(false);

    if (response.ok) {
      const payload = (await response.json()) as {
        data: {
          suggestedPlots: Array<{
            id: string;
            plotNumber: string;
            planPosX: number;
            planPosY: number;
            houseType: string | null;
            planStatus: "AVAILABLE" | "RESERVED_SOLD" | "FUTURE_RELEASE" | "UNKNOWN";
          }>;
          unmatchedSuggestions: string[];
          scene: SiteMapScene;
        };
      };
      setUnmatchedSuggestions(payload.data.unmatchedSuggestions ?? []);
      setDraftMode(true);
      setDraftScene(payload.data.scene);
      setSelectedRoadId(payload.data.scene.roads[0]?.id ?? "");
      setStatusMessage(
        payload.data.suggestedPlots.length > 0
          ? `AI mapped ${payload.data.suggestedPlots.length} plot${payload.data.suggestedPlots.length === 1 ? "" : "s"} for review.`
          : "The AI could not confidently map any plots from this plan. Add plots manually below and place them on the source image.",
      );
      setMarkers((current) =>
        current.map((plot) => {
          const suggestion = payload.data.suggestedPlots.find((item) => item.id === plot.id);
          return suggestion
            ? {
                ...plot,
                planPosX: suggestion.planPosX,
                planPosY: suggestion.planPosY,
                houseType: suggestion.houseType,
                planStatus: suggestion.planStatus,
              }
            : plot;
        }),
      );
    }
  }, [siteId]);

  const regenerateSceneFromAi = useCallback(async () => {
    if (!imagePath) {
      return;
    }

    setRegeneratingScene(true);
    setStatusMessage(null);

    const response = await fetch(`/api/sites/${siteId}/plan/auto-map`, {
      method: "POST",
    });

    setRegeneratingScene(false);

    if (!response.ok) {
      setStatusMessage("Unable to regenerate the road scene from AI.");
      return;
    }

    const payload = (await response.json()) as {
      data: {
        scene: SiteMapScene;
      };
    };

    setPreviousDraftScene(draftScene);
    setDraftScene(payload.data.scene);
    setSelectedRoadId(payload.data.scene.roads[0]?.id ?? "");
    setDraftMode(true);
    setStatusMessage("Scene regenerated from AI. Compare it to your previous draft and restore the old scene if needed.");
  }, [draftScene, imagePath, siteId]);

  function restorePreviousDraftScene() {
    if (!previousDraftScene) {
      return;
    }

    setDraftScene(previousDraftScene);
    setSelectedRoadId(previousDraftScene.roads[0]?.id ?? "");
    setPreviousDraftScene(null);
    setDraftMode(true);
    setStatusMessage("Previous draft scene restored.");
  }

  function autoAlignDraftMarkers() {
    const nextPositions = assistPlotAlignment(markers, draftScene);
    if (nextPositions.size === 0) {
      setStatusMessage("There are no mapped plot markers to align yet.");
      return;
    }

    setMarkers((current) =>
      current.map((plot) => {
        const next = nextPositions.get(plot.id);
        if (!next) {
          return plot;
        }
        return {
          ...plot,
          planPosX: next.planPosX,
          planPosY: next.planPosY,
        };
      }),
    );
    setDraftMode(true);
    setStatusMessage("Draft markers auto-aligned to reduce overlaps, pull them off roads, and tighten rows.");
  }

  useEffect(() => {
    if (autoRunOnLoad && imagePath) {
      const timer = window.setTimeout(() => {
        void autoMap();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [autoMap, autoRunOnLoad, imagePath]);

  async function applyDraft() {
    setSavingDraft(true);
    setStatusMessage(null);
    const response = await fetch(`/api/sites/${siteId}/plan/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plots: markers
          .filter((plot) => !plot.isGeneralSitePlot && plot.planPosX !== null && plot.planPosY !== null)
          .map((plot) => ({
            id: plot.id,
            planPosX: plot.planPosX,
            planPosY: plot.planPosY,
            houseType: plot.houseType ?? null,
            planStatus: plot.planStatus,
          })),
        scene: draftScene,
      }),
    });
    setSavingDraft(false);

    if (response.ok) {
      setDraftMode(false);
      setStatusMessage("Interactive map updated from the reviewed source plan.");
      window.location.reload();
    }
  }

  function addRoad(orientation: "HORIZONTAL" | "VERTICAL") {
    const road = {
      id: `manual-road-${Date.now()}`,
      x: 50,
      y: 50,
      width: orientation === "HORIZONTAL" ? 40 : 8,
      height: orientation === "HORIZONTAL" ? 8 : 40,
      rotation: 0,
      radius: 3,
    };
    setDraftScene((current) => ({ roads: [...current.roads, road] }));
    setSelectedRoadId(road.id);
    setDraftMode(true);
    setStatusMessage("Added a road band to the review scene. Drag it into position before saving.");
  }

  function removeSelectedRoad() {
    if (!selectedRoad) {
      return;
    }

    setDraftScene((current) => ({
      roads: current.roads.filter((road) => road.id !== selectedRoad.id),
    }));
    setSelectedRoadId((current) => (current === selectedRoad.id ? "" : current));
  }

  function updateSelectedRoad(partial: Partial<SiteMapScene["roads"][number]>) {
    if (!selectedRoad) {
      return;
    }

    setDraftScene((current) => ({
      roads: current.roads.map((road) =>
        road.id === selectedRoad.id
          ? {
              ...road,
              ...partial,
            }
          : road,
      ),
    }));
  }

  async function addManualPlot() {
    const nextPlotNumber = manualPlotNumber.trim();

    if (!nextPlotNumber) {
      setStatusMessage("Enter a plot number before adding a manual plot.");
      return;
    }

    if (markers.some((plot) => plot.plotNumber.trim().toLowerCase() === nextPlotNumber.toLowerCase())) {
      setStatusMessage(`Plot ${nextPlotNumber} already exists for this development.`);
      return;
    }

    setAddingManualPlot(true);
    setStatusMessage(null);

    const response = await fetch("/api/plots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId,
        plotNumber: nextPlotNumber,
        houseType: manualHouseType.trim() || undefined,
        addressLine1: `${siteName} - ${nextPlotNumber}`,
        plotStatus: "ACTIVE",
        completedFlag: false,
      }),
    });

    setAddingManualPlot(false);

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
      setStatusMessage(payload?.error?.message ?? "Unable to add the manual plot.");
      return;
    }

    const payload = (await response.json()) as {
      data: { id: string; plotNumber: string; houseType: string | null };
    };

    const nextPlot: PlanPlot = {
      id: payload.data.id,
      plotNumber: payload.data.plotNumber,
      isGeneralSitePlot: false,
      planPosX: null,
      planPosY: null,
      houseType: payload.data.houseType,
      planStatus: "UNKNOWN",
    };

    setMarkers((current) =>
      [...current, nextPlot].sort((left, right) => {
        if (left.isGeneralSitePlot && !right.isGeneralSitePlot) {
          return -1;
        }
        if (!left.isGeneralSitePlot && right.isGeneralSitePlot) {
          return 1;
        }
        return left.plotNumber.localeCompare(right.plotNumber, undefined, { numeric: true, sensitivity: "base" });
      }),
    );
    setSelectedPlotId(nextPlot.id);
    setHouseType(nextPlot.houseType ?? "");
    setManualPlotNumber("");
    setManualHouseType("");
    setStatusMessage(`Plot ${nextPlot.plotNumber} added. Select its position on the source plan to place it on the interactive map.`);
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      await uploadFile(file);
      event.target.value = "";
    }
  }

  async function onPaste(event: ClipboardEvent<HTMLDivElement>) {
    const item = Array.from(event.clipboardData.items).find((entry) => entry.type.startsWith("image/"));
    const file = item?.getAsFile();
    if (file) {
      event.preventDefault();
      await uploadFile(file);
    }
  }

  async function savePlotPosition(x: number, y: number) {
    if (!selectedPlot) {
      return;
    }

    if (draftMode) {
      setMarkers((current) =>
        current.map((plot) =>
          plot.id === selectedPlot.id ? { ...plot, planPosX: x, planPosY: y, houseType: houseType || null, planStatus: plot.planStatus } : plot,
        ),
      );
      return;
    }

    const response = await fetch(`/api/plots/${selectedPlot.id}/plan`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planPosX: x,
        planPosY: y,
        houseType: houseType || undefined,
        planStatus: selectedPlot.planStatus,
      }),
    });

    if (response.ok) {
      setMarkers((current) =>
        current.map((plot) =>
          plot.id === selectedPlot.id ? { ...plot, planPosX: x, planPosY: y, houseType: houseType || null, planStatus: plot.planStatus } : plot,
        ),
      );
    }
  }

  function updateMarkerPosition(plotId: string, x: number, y: number) {
    setMarkers((current) =>
      current.map((plot) =>
        plot.id === plotId
          ? {
              ...plot,
              planPosX: Number(Math.max(0, Math.min(100, x)).toFixed(2)),
              planPosY: Number(Math.max(0, Math.min(100, y)).toFixed(2)),
            }
          : plot,
      ),
    );
  }

  function startDragging(plotId: string) {
    if (!draftMode) {
      return;
    }
    draggingPlotIdRef.current = plotId;
  }

  function startDraggingRoad(
    roadId: string,
    event: React.PointerEvent<HTMLButtonElement>,
    road: SiteMapScene["roads"][number],
  ) {
    if (!draftMode || !imageRef.current) {
      return;
    }

    const rect = imageRef.current.getBoundingClientRect();
    const pointerX = ((event.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((event.clientY - rect.top) / rect.height) * 100;
    draggingRoadIdRef.current = roadId;
    pointerOffsetRef.current = {
      x: pointerX - road.x,
      y: pointerY - road.y,
    };
    setSelectedRoadId(roadId);
  }

  function stopDragging() {
    draggingPlotIdRef.current = null;
    draggingRoadIdRef.current = null;
    pointerOffsetRef.current = null;
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draftMode || !imageRef.current) {
      return;
    }

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    if (draggingPlotIdRef.current) {
      updateMarkerPosition(draggingPlotIdRef.current, x, y);
      return;
    }

    if (draggingRoadIdRef.current) {
      const selected = draftScene.roads.find((road) => road.id === draggingRoadIdRef.current);
      const pointerOffset = pointerOffsetRef.current;
      if (!selected || !pointerOffset) {
        return;
      }

      setDraftScene((current) => ({
        roads: current.roads.map((road) =>
          road.id === draggingRoadIdRef.current
            ? {
                ...road,
                x: Number(Math.max(road.width / 2, Math.min(100 - road.width / 2, x - pointerOffset.x)).toFixed(2)),
                y: Number(Math.max(road.height / 2, Math.min(100 - road.height / 2, y - pointerOffset.y)).toFixed(2)),
              }
            : road,
        ),
      }));
    }
  }

  function handlePlanClick(event: React.MouseEvent<HTMLDivElement>) {
    if (!imageRef.current || !selectedPlot) {
      return;
    }

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    void savePlotPosition(Number(x.toFixed(2)), Number(y.toFixed(2)));
  }

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Badge>AI source plan</Badge>
        <h2 className="text-xl font-semibold tracking-[-0.03em]">Source image and AI review</h2>
      </div>
      <p className="text-sm leading-6 text-[var(--muted-foreground)]">
        Use the uploaded plan only as a calibration source for AI extraction and marker review. Once saved, the development workspace uses the
        app&apos;s own interactive map rather than the original image.
      </p>

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <label className="block text-sm font-medium">Plot to review</label>
          <Select
            value={selectedPlotId}
            onChange={(event) => {
              const nextId = event.target.value;
              setSelectedPlotId(nextId);
              const nextPlot = markers.find((plot) => plot.id === nextId);
              setHouseType(nextPlot?.houseType ?? "");
            }}
          >
            {selectablePlots.map((plot) => (
              <option key={plot.id} value={plot.id}>
                {plot.plotNumber}
              </option>
            ))}
          </Select>

          <div>
            <label className="mb-2 block text-sm font-medium">House type</label>
            <Input value={houseType} onChange={(event) => setHouseType(event.target.value)} placeholder="Optional house type" />
          </div>

          <div className="rounded-[20px] border border-dashed border-white/50 bg-white/35 p-4" onPaste={onPaste} tabIndex={0}>
            <label className="block text-sm font-medium">Upload or paste plan image</label>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Choose a file or paste an image directly into this panel. The image is stored as the AI reference plan, not the final working
              map.
            </p>
            <Input className="mt-3" type="file" accept="image/*" onChange={onFileChange} />
            {uploading ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">Uploading site plan...</p> : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => void autoMap()} disabled={!imagePath || autoMapping}>
                {autoMapping ? "Generating map..." : "Auto-position with AI"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => void regenerateSceneFromAi()} disabled={!imagePath || regeneratingScene}>
                {regeneratingScene ? "Refreshing scene..." : "Regenerate scene from AI"}
              </Button>
              <Button type="button" variant="ghost" onClick={autoAlignDraftMarkers} disabled={!imagePath}>
                Auto-align draft markers
              </Button>
              {draftMode ? (
                <Button type="button" onClick={() => void applyDraft()} disabled={savingDraft}>
                  {savingDraft ? "Saving review..." : "Save reviewed map"}
                </Button>
              ) : null}
              {previousDraftScene ? (
                <Button type="button" variant="ghost" onClick={restorePreviousDraftScene}>
                  Restore previous draft scene
                </Button>
              ) : null}
            </div>
            {draftMode ? (
              <p className="mt-3 text-sm text-[var(--muted-foreground)]">
                Review mode is active. Drag markers and road bands, or click the plan to refine the selected plot before saving.
              </p>
            ) : null}
            {unmatchedSuggestions.length > 0 ? (
              <p className="mt-3 text-sm text-[var(--muted-foreground)]">Unmatched AI suggestions: {unmatchedSuggestions.join(", ")}</p>
            ) : null}
            {statusMessage ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">{statusMessage}</p> : null}
          </div>

          {!imagePath ? (
            <div className="rounded-[20px] border border-white/35 bg-white/42 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Manual plot input</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                Use manual plot input only when you do not have a site drawing to give the AI. The plot will appear in the dropdown so you
                can place it directly on the app map later.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <Input value={manualPlotNumber} onChange={(event) => setManualPlotNumber(event.target.value)} placeholder="Plot number, e.g. 14 or A3" />
                <Input value={manualHouseType} onChange={(event) => setManualHouseType(event.target.value)} placeholder="Optional house type" />
                <Button type="button" onClick={() => void addManualPlot()} disabled={addingManualPlot}>
                  {addingManualPlot ? "Adding..." : "Add plot"}
                </Button>
              </div>
            </div>
          ) : null}

          <div className="rounded-[20px] border border-white/35 bg-white/42 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">How to use</h3>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--muted-foreground)]">
              <li>1. Upload or paste the source plan image.</li>
              <li>2. Run the AI mapping pass.</li>
              <li>3. Drag draft markers and road bands, or click to refine the selected plot.</li>
              <li>4. Save the reviewed scene to publish the live app map.</li>
            </ol>
          </div>

          {imagePath ? (
            <div className="rounded-[20px] border border-white/35 bg-white/42 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">Road scene review</h3>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="ghost" onClick={() => addRoad("HORIZONTAL")}>
                    Add horizontal road
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => addRoad("VERTICAL")}>
                    Add vertical road
                  </Button>
                </div>
              </div>
              {draftScene.roads.length > 0 ? (
                <>
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-medium">Selected road band</label>
                    <Select value={selectedRoadId} onChange={(event) => setSelectedRoadId(event.target.value)}>
                      {draftScene.roads.map((road) => (
                        <option key={road.id} value={road.id}>
                          {formatRoadLabel(road.id)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  {selectedRoad ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <Input
                        type="number"
                        step="0.5"
                        value={selectedRoad.width}
                        onChange={(event) => updateSelectedRoad({ width: Number(event.target.value) || selectedRoad.width })}
                        placeholder="Road width"
                      />
                      <Input
                        type="number"
                        step="0.5"
                        value={selectedRoad.height}
                        onChange={(event) => updateSelectedRoad({ height: Number(event.target.value) || selectedRoad.height })}
                        placeholder="Road height"
                      />
                      <Input
                        type="number"
                        step="1"
                        value={selectedRoad.rotation}
                        onChange={(event) => updateSelectedRoad({ rotation: Number(event.target.value) || 0 })}
                        placeholder="Rotation"
                      />
                      <Input
                        type="number"
                        step="0.5"
                        value={selectedRoad.radius}
                        onChange={(event) => updateSelectedRoad({ radius: Number(event.target.value) || 0 })}
                        placeholder="Corner radius"
                      />
                    </div>
                  ) : null}
                  <div className="mt-3">
                    <Button type="button" variant="ghost" onClick={removeSelectedRoad} disabled={!selectedRoad}>
                      Delete selected road
                    </Button>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                  No road geometry has been defined yet. Add simple road bands here if the AI scene needs help.
                </p>
              )}
            </div>
          ) : null}
        </div>

        <div>
          {!imagePath ? (
            <div className="flex min-h-[420px] items-center justify-center rounded-[24px] border border-dashed border-white/45 bg-white/32 px-6 text-center text-sm leading-6 text-[var(--muted-foreground)]">
              Upload or paste a source plan image to start AI-assisted plot mapping.
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-[24px] border border-white/40 bg-white/32 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
              <div className="relative cursor-crosshair" onClick={handlePlanClick} onPointerMove={handlePointerMove} onPointerUp={stopDragging} onPointerLeave={stopDragging}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={imageRef} src={imagePath} alt="Site plan source" className="h-auto w-full rounded-[18px]" />
                {draftScene.roads.map((road) => (
                  <div
                    key={road.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${road.x}%`,
                      top: `${road.y}%`,
                      width: `${road.width}%`,
                      height: `${road.height}%`,
                      transform: `translate(-50%, -50%) rotate(${road.rotation}deg)`,
                      transformOrigin: "center",
                    }}
                  >
                    <button
                      type="button"
                      className={`absolute inset-0 border shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_10px_24px_rgba(76,61,48,0.16)] ${
                        selectedRoadId === road.id ? "border-[rgba(8,92,188,0.85)]" : "border-[rgba(140,122,96,0.35)]"
                      } bg-[rgba(181,166,146,0.42)]`}
                      style={{
                        borderRadius: `${road.radius}vw`,
                      }}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setSelectedRoadId(road.id);
                      }}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        startDraggingRoad(road.id, event, road);
                      }}
                    />
                    <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[rgba(255,255,255,0.82)] px-2 py-0.5 text-[10px] font-semibold text-[rgba(58,47,36,0.92)] shadow-[0_6px_14px_rgba(76,61,48,0.12)]">
                      {formatRoadLabel(road.id)}
                    </span>
                  </div>
                ))}
                {markers
                  .filter((plot) => !plot.isGeneralSitePlot && plot.planPosX !== null && plot.planPosY !== null)
                  .map((plot) => (
                    <Link
                      key={plot.id}
                      href={`/plots/${plot.id}`}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${plot.planPosX}%`, top: `${plot.planPosY}%` }}
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        startDragging(plot.id);
                      }}
                    >
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-white/80 bg-[rgba(16,91,170,0.92)] px-1 text-[8px] font-semibold text-white shadow-[0_8px_18px_rgba(16,91,170,0.24)]">
                        {plot.plotNumber}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

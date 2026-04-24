import { readFile } from "fs/promises";
import path from "path";
import { AppError } from "@/features/shared/errors";

function normalizePlotNumber(value: string) {
  return value.trim().toUpperCase().replace(/^PLOT\s*/i, "").replace(/\s+/g, "");
}

function extractJson(text: string) {
  const cleaned = text.replace(/```json|```/gi, "").trim();
  return JSON.parse(cleaned) as {
    plots?: Array<{
      plotNumber: string;
      x: number;
      y: number;
      houseType?: string;
      planStatus?: string;
    }>;
    scene?: {
      roads?: Array<{
        id?: string;
        x: number;
        y: number;
        width: number;
        height: number;
        rotation?: number;
        radius?: number;
      }>;
    };
  };
}

export type SitePlanAiSuggestion = {
  plotNumber: string;
  planPosX: number;
  planPosY: number;
  houseType: string | null;
  planStatus: "AVAILABLE" | "RESERVED_SOLD" | "FUTURE_RELEASE" | "UNKNOWN";
};

export type SitePlanAiScene = {
  roads: Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    radius: number;
  }>;
};

function normalizePlanStatus(value?: string) {
  const normalized = value?.trim().toUpperCase().replace(/[\s/-]+/g, "_");

  if (normalized === "AVAILABLE") {
    return "AVAILABLE";
  }

  if (normalized === "RESERVED" || normalized === "SOLD" || normalized === "RESERVED_SOLD") {
    return "RESERVED_SOLD";
  }

  if (normalized === "FUTURE" || normalized === "FUTURE_RELEASE") {
    return "FUTURE_RELEASE";
  }

  return "UNKNOWN";
}

export async function analyzeSitePlanWithAi(input: {
  planImagePath: string;
  planImageMimeType?: string | null;
  existingPlotNumbers?: string[];
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    throw new AppError(400, "GEMINI_NOT_CONFIGURED", "GEMINI_API_KEY is not configured.");
  }

  const localPath = path.join(process.cwd(), "public", input.planImagePath.replace(/^\//, ""));
  const imageBase64 = await readFile(localPath, { encoding: "base64" });
  const existingPlotNumbers = input.existingPlotNumbers?.filter(Boolean) ?? [];

  const prompt = [
    "Analyze this residential site plan and return JSON only.",
    'Schema: {"plots":[{"plotNumber":"string","x":0-100,"y":0-100,"houseType":"string|null","planStatus":"AVAILABLE|RESERVED_SOLD|FUTURE_RELEASE|UNKNOWN"}],"scene":{"roads":[{"id":"string","x":0-100,"y":0-100,"width":0.5-100,"height":0.5-100,"rotation":-180-180,"radius":0-20}]}}',
    "Use x and y as the center position percentages from the top-left of the image.",
    "This output will be used to build an app-native interactive map, so focus on clean marker positions, real road context, and legend-derived house types.",
    "Add scene.roads as broad road rectangles or curved road bands that reflect the actual road circulation in the plan. Keep the road geometry simple and accurate to the layout, not decorative.",
    existingPlotNumbers.length > 0
      ? `Existing plots in the database: ${existingPlotNumbers.join(", ")}. Match to these whenever possible.`
      : "There are no existing plots yet. The visible plot numbers on the drawing should become the source of truth.",
    "Only return plot numbers you can clearly identify on the plan.",
    "If a house type legend is visible, infer the house type for each plot when possible.",
    "Infer the legend status for each plot from the plan colours and legend: AVAILABLE, RESERVED_SOLD, FUTURE_RELEASE, or UNKNOWN if unclear.",
  ].join("\n");

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: input.planImageMimeType || "image/png",
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new AppError(502, "GEMINI_REQUEST_FAILED", "Gemini request failed.", await response.text());
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("") || "";
  const parsed = extractJson(text);
  const deduped = new Map<string, SitePlanAiSuggestion>();

  for (const item of parsed.plots ?? []) {
    const trimmed = item.plotNumber?.trim();
    if (!trimmed) {
      continue;
    }

    const normalized = normalizePlotNumber(trimmed);
    if (!normalized) {
      continue;
    }

    if (!deduped.has(normalized)) {
      deduped.set(normalized, {
        plotNumber: trimmed,
        planPosX: Math.max(0, Math.min(100, item.x)),
        planPosY: Math.max(0, Math.min(100, item.y)),
        houseType: item.houseType?.trim() || null,
        planStatus: normalizePlanStatus(item.planStatus),
      });
    }
  }

  return {
    suggestions: Array.from(deduped.values()),
    scene: {
      roads: (parsed.scene?.roads ?? [])
        .filter(
          (road) =>
            Number.isFinite(road.x) &&
            Number.isFinite(road.y) &&
            Number.isFinite(road.width) &&
            Number.isFinite(road.height),
        )
        .map((road, index) => ({
          id: road.id?.trim() || `ai-road-${index + 1}`,
          x: Math.max(0, Math.min(100, road.x)),
          y: Math.max(0, Math.min(100, road.y)),
          width: Math.max(0.5, Math.min(100, road.width)),
          height: Math.max(0.5, Math.min(100, road.height)),
          rotation: Math.max(-180, Math.min(180, road.rotation ?? 0)),
          radius: Math.max(0, Math.min(20, road.radius ?? 3)),
        })),
    } satisfies SitePlanAiScene,
    normalizePlotNumber,
  };
}

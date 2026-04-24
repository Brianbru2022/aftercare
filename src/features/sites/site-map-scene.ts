import { z } from "zod";

export const siteMapRoadSchema = z.object({
  id: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().min(0.5).max(100),
  height: z.number().min(0.5).max(100),
  rotation: z.number().min(-180).max(180).default(0),
  radius: z.number().min(0).max(20).default(2),
});

export const siteMapSceneSchema = z.object({
  roads: z.array(siteMapRoadSchema).default([]),
});

export type SiteMapScene = z.infer<typeof siteMapSceneSchema>;

type PlotLike = {
  planPosX: number | null;
  planPosY: number | null;
};

function groupNumeric(values: number[], threshold: number) {
  const sorted = [...values].sort((left, right) => left - right);
  const groups: number[][] = [];

  for (const value of sorted) {
    const current = groups[groups.length - 1];
    if (!current || Math.abs(current[current.length - 1] - value) > threshold) {
      groups.push([value]);
      continue;
    }
    current.push(value);
  }

  return groups;
}

export function buildFallbackSiteMapScene(plots: PlotLike[]): SiteMapScene {
  const mappedPlots = plots.filter((plot) => plot.planPosX !== null && plot.planPosY !== null) as Array<{
    planPosX: number;
    planPosY: number;
  }>;

  if (mappedPlots.length === 0) {
    return { roads: [] };
  }

  const xGroups = groupNumeric(
    mappedPlots.map((plot) => plot.planPosX),
    12,
  );
  const yGroups = groupNumeric(
    mappedPlots.map((plot) => plot.planPosY),
    12,
  );

  const roads: SiteMapScene["roads"] = [];

  for (let index = 0; index < yGroups.length - 1; index += 1) {
    const currentGroup = yGroups[index];
    const nextGroup = yGroups[index + 1];
    const currentMax = Math.max(...currentGroup);
    const nextMin = Math.min(...nextGroup);
    const gap = nextMin - currentMax;

    if (gap >= 8) {
      roads.push({
        id: `fallback-h-${index}`,
        x: 50,
        y: Number(((currentMax + nextMin) / 2).toFixed(2)),
        width: 88,
        height: Number(Math.min(Math.max(gap * 0.6, 4), 10).toFixed(2)),
        rotation: 0,
        radius: 3,
      });
    }
  }

  for (let index = 0; index < xGroups.length - 1; index += 1) {
    const currentGroup = xGroups[index];
    const nextGroup = xGroups[index + 1];
    const currentMax = Math.max(...currentGroup);
    const nextMin = Math.min(...nextGroup);
    const gap = nextMin - currentMax;

    if (gap >= 10) {
      roads.push({
        id: `fallback-v-${index}`,
        x: Number(((currentMax + nextMin) / 2).toFixed(2)),
        y: 50,
        width: Number(Math.min(Math.max(gap * 0.55, 4), 10).toFixed(2)),
        height: 84,
        rotation: 0,
        radius: 3,
      });
    }
  }

  return {
    roads,
  };
}

export function parseSiteMapScene(input: unknown): SiteMapScene | null {
  if (!input) {
    return null;
  }

  const parsed = siteMapSceneSchema.safeParse(input);
  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}

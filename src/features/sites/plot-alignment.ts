import type { SiteMapScene } from "@/features/sites/site-map-scene";

type AlignablePlot = {
  id: string;
  planPosX: number | null;
  planPosY: number | null;
  isGeneralSitePlot?: boolean;
};

type Point = {
  id: string;
  x: number;
  y: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function isInsideRoad(point: Point, scene: SiteMapScene) {
  return scene.roads.find((road) => {
    const left = road.x - road.width / 2;
    const right = road.x + road.width / 2;
    const top = road.y - road.height / 2;
    const bottom = road.y + road.height / 2;
    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  });
}

function pushOutOfRoad(point: Point, scene: SiteMapScene) {
  const road = isInsideRoad(point, scene);
  if (!road) {
    return point;
  }

  const left = road.x - road.width / 2;
  const right = road.x + road.width / 2;
  const top = road.y - road.height / 2;
  const bottom = road.y + road.height / 2;
  const padding = 1.2;
  const distances = [
    { axis: "x" as const, value: left - padding, distance: Math.abs(point.x - left) },
    { axis: "x" as const, value: right + padding, distance: Math.abs(right - point.x) },
    { axis: "y" as const, value: top - padding, distance: Math.abs(point.y - top) },
    { axis: "y" as const, value: bottom + padding, distance: Math.abs(bottom - point.y) },
  ].sort((a, b) => a.distance - b.distance);

  const nearest = distances[0];
  return nearest.axis === "x"
    ? { ...point, x: clamp(nearest.value, 0, 100) }
    : { ...point, y: clamp(nearest.value, 0, 100) };
}

function alignAxis(points: Point[], axis: "x" | "y", threshold: number) {
  const sorted = [...points].sort((left, right) => left[axis] - right[axis]);
  const groups: Point[][] = [];

  for (const point of sorted) {
    const current = groups[groups.length - 1];
    if (!current || Math.abs(current[current.length - 1][axis] - point[axis]) > threshold) {
      groups.push([point]);
      continue;
    }
    current.push(point);
  }

  for (const group of groups) {
    if (group.length < 2) {
      continue;
    }
    const average = group.reduce((sum, item) => sum + item[axis], 0) / group.length;
    for (const point of group) {
      point[axis] = Number(average.toFixed(2));
    }
  }
}

function separateOverlaps(points: Point[], minDistance: number) {
  for (let iteration = 0; iteration < 12; iteration += 1) {
    for (let leftIndex = 0; leftIndex < points.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < points.length; rightIndex += 1) {
        const left = points[leftIndex];
        const right = points[rightIndex];
        const dx = right.x - left.x;
        const dy = right.y - left.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 0.001;

        if (distance >= minDistance) {
          continue;
        }

        const push = (minDistance - distance) / 2;
        const offsetX = (dx / distance) * push;
        const offsetY = (dy / distance) * push;

        left.x = clamp(Number((left.x - offsetX).toFixed(2)), 0, 100);
        left.y = clamp(Number((left.y - offsetY).toFixed(2)), 0, 100);
        right.x = clamp(Number((right.x + offsetX).toFixed(2)), 0, 100);
        right.y = clamp(Number((right.y + offsetY).toFixed(2)), 0, 100);
      }
    }
  }
}

export function assistPlotAlignment(plots: AlignablePlot[], scene: SiteMapScene) {
  const points = plots
    .filter((plot) => !plot.isGeneralSitePlot && plot.planPosX !== null && plot.planPosY !== null)
    .map((plot) => ({
      id: plot.id,
      x: plot.planPosX as number,
      y: plot.planPosY as number,
    }));

  for (let iteration = 0; iteration < 3; iteration += 1) {
    for (let index = 0; index < points.length; index += 1) {
      points[index] = pushOutOfRoad(points[index], scene);
    }
    alignAxis(points, "y", 3.4);
    alignAxis(points, "x", 3.8);
    separateOverlaps(points, 4.6);
  }

  return new Map(points.map((point) => [point.id, { planPosX: point.x, planPosY: point.y }]));
}

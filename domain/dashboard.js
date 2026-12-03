import { getBriefResult } from "./brief.js";
import { findPhoto } from "./photos.js";

function counts(photos, key) {
  const totals = new Map();
  for (const photo of photos) totals.set(photo[key], (totals.get(photo[key]) || 0) + 1);
  return Array.from(totals).sort((a, b) => b[1] - a[1]);
}

export function summarizeWorkspace(data, shoot) {
  const matches = (id) => !shoot || findPhoto(id)?.shoot === shoot;
  const projects = data.projects.filter((project) => !shoot || project.photoIds.some(matches));
  const deliveries = data.deliveries.filter((delivery) => !shoot || delivery.photoIds.some(matches));
  const photos = deliveries.flatMap(({ photoIds }) => photoIds.filter(matches).map(findPhoto).filter(Boolean));
  return {
    deliveries,
    stats: [
      ["Saved selections", projects.length],
      ["Briefs complete", projects.filter((project) => getBriefResult(project).ready).length],
      ["Completed deliveries", deliveries.length],
      ["Photos delivered", photos.length],
    ],
    byShoot: counts(photos, "shoot"),
    byShot: counts(photos, "shot"),
  };
}

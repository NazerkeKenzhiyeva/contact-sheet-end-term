export const shoots = [
  { key: "after-hours", name: "After Hours", date: "2026-11-14", lighting: "Hard light", tone: "Cool", location: "Concrete studio" },
  { key: "first-light", name: "First Light", date: "2026-11-18", lighting: "Natural light", tone: "Warm", location: "Coastal trail" },
  { key: "studio-objects", name: "Studio Objects", date: "2026-11-21", lighting: "Studio light", tone: "Warm", location: "Studio 02" },
  { key: "blue-hour", name: "Blue Hour", date: "2026-11-26", lighting: "Mixed light", tone: "Cool", location: "City streets" },
];

const shots = ["Wide", "Portrait", "Portrait", "Detail", "Medium"];
const shootFraming = [
  "PM PDM W P W P D M M P W D P W P M P D M W P D".replaceAll(" ", ""),
  "P W P D W M P W D P W M D M D P W P M W M D P W P".replaceAll(" ", ""),
  "W P M D M M M W M D D M D M D D M P M D W D M D W".replaceAll(" ", ""),
  "P P W P D M M D W P W D P M W D M M D P P D P W P".replaceAll(" ", ""),
];
const framingNames = { W: "Wide", P: "Portrait", D: "Detail", M: "Medium" };
const titles = { Wide: "Establishing shot", Portrait: "Portrait study", Detail: "Detail study", Medium: "Mid shot" };
export const photos = shoots.flatMap((shoot, group) => Array.from({ length: 25 }, (_, index) => {
  const frame = index + 1;
  const shot = framingNames[shootFraming[group][index]];
  const orientation = shot === "Wide" ? "Landscape" : shot === "Portrait" ? "Portrait" : index % 2 ? "Square" : "Landscape";
  const number = String(frame).padStart(2, "0");
  return {
    id: group * 25 + frame,
    filename: shoot.key.toUpperCase().replaceAll("-", "_") + "_" + number + ".JPG",
    title: titles[shot] + " " + number,
    shoot: shoot.name, shot, orientation,
    lighting: shoot.lighting, tone: shoot.tone, location: shoot.location, date: shoot.date,
    image: "/photos/" + shoot.key + "-" + number + ".jpg",
  };
}));

export const facets = {
  shoot: shoots.map(({ name }) => name),
  shot: [...new Set(shots)],
  orientation: ["Landscape", "Portrait", "Square"],
  lighting: ["Hard light", "Natural light", "Studio light", "Mixed light"],
  tone: ["Cool", "Warm"],
};

export function findPhoto(id) {
  return photos.find((photo) => photo.id === Number(id));
}

export function listPhotos(params) {
  const query = (params.get("q") || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = photos.filter((photo) => {
    const text = [photo.filename, photo.title, photo.shoot, photo.shot, photo.location].join(" ").toLowerCase();
    return query.every((word) => text.includes(word))
      && Object.keys(facets).every((key) => !params.get(key) || params.get(key) === photo[key]);
  });
  if (params.get("sort") === "name") matches.sort((a, b) => a.filename.localeCompare(b.filename));
  if (params.get("sort") === "recent") matches.sort((a, b) => b.date.localeCompare(a.date) || a.id - b.id);
  const preferredSize = Number(params.get("size"));
  const size = [9, 12, 24].includes(preferredSize) ? preferredSize : 12;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get("page"), 10) || 1));
  return { items: matches.slice((page - 1) * size, page * size), total: matches.length, page, pages, size, facets };
}

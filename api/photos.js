import { findPhoto, listPhotos } from "../domain/photos.js";

export function respondToPhotos(url) {
  if (url.searchParams.has("id")) {
    const id = url.searchParams.get("id");
    const photo = /^\d+$/.test(id) ? findPhoto(id) : undefined;
    return photo ? { status: 200, body: photo } : { status: 404, body: { error: "This photo was not found." } };
  }
  return { status: 200, body: listPhotos(url.searchParams) };
}

export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Use GET." });
  const { status, body } = respondToPhotos(new URL(req.url, "https://contact-sheet.local"));
  return res.status(status).json(body);
}

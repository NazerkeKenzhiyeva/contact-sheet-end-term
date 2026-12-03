const cache = new Map();
const pending = new Map();

async function request(path, force = false) {
  if (pending.has(path)) return pending.get(path);
  const entry = cache.get(path);
  if (!force && entry && Date.now() - entry.time < 60_000) return entry.data;
  const promise = fetch(path).catch(() => {
    throw new Error(navigator.onLine
      ? "The photo library did not respond. Please try again."
      : "This part of the library has not been cached. Reopen a view you loaded online.");
  }).then(async (response) => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The photo library did not respond.");
    if (cache.size >= 70) cache.delete(cache.keys().next().value);
    cache.set(path, { data, time: Date.now() });
    return data;
  }).finally(() => pending.delete(path));
  pending.set(path, promise);
  return promise;
}

export const getPhotos = (query, force) => request("/api/photos" + (query ? "?" + query : ""), force);
export const getPhoto = (id, force) => request("/api/photos?id=" + encodeURIComponent(id), force);

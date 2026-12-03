import { findPhoto } from "./photos.js";

export const defaultBrief = { target: 12, portraits: 2, wides: 1 };
export const defaultDraft = {
  title: "After Hours / Client selects",
  ...defaultBrief,
  photoIds: [1, 2, 3, 4, 5, 7],
};

export const practicePicks = [1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13, 15];

export function validateBrief(draft) {
  if (!draft.title.trim() || draft.title.trim().length > 80) return "Enter a title from 1 to 80 characters.";
  if (!Number.isInteger(draft.target) || draft.target < 1 || draft.target > 24) return "The delivery must contain 1–24 photos.";
  if (![draft.portraits, draft.wides].every((value) => Number.isInteger(value) && value >= 0 && value <= draft.target)) {
    return "The shot minimums must be between zero and the total photo count.";
  }
  if (draft.portraits + draft.wides > draft.target) return "Portraits and wide shots together cannot exceed the total.";
  return "";
}

export function getBriefResult(draft) {
  const selected = [...new Set(draft.photoIds)].map(findPhoto).filter(Boolean);
  const total = selected.length;
  const portraitCount = selected.filter((photo) => photo.shot === "Portrait").length;
  const wideCount = selected.filter((photo) => photo.shot === "Wide").length;
  const checks = [
    { label: "Total photos", current: total, needed: draft.target, exact: true, passed: total === draft.target },
    { label: "Portraits", current: portraitCount, needed: draft.portraits, passed: portraitCount >= draft.portraits },
    { label: "Wide shots", current: wideCount, needed: draft.wides, passed: wideCount >= draft.wides },
  ];
  const error = validateBrief(draft);
  return { selected, checks, error, ready: !error && checks.every((check) => check.passed) };
}

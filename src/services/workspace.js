import { collection, deleteDoc, doc, getDocFromServer, getDocsFromServer, setDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase.js";
import { defaultDraft, getBriefResult, validateBrief } from "../../domain/brief.js";
import { findPhoto } from "../../domain/photos.js";

const draftKey = "contact-sheet-current-v1";
const workspaceKey = "contact-sheet-local-v1";
const space = (uid, name = "projects") => collection(db, "users", uid, name);

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { throw new Error("This browser could not save the local project."); }
}

export function readDraft(uid) {
  return read(draftKey + ":" + (uid || "guest"), defaultDraft);
}
export function saveDraft(uid, draft) {
  write(draftKey + ":" + (uid || "guest"), draft);
}

function localWorkspace() {
  return read(workspaceKey, { projects: [], deliveries: [] });
}

function newest(records) {
  return [...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listWorkspace(uid) {
  if (!uid) {
    const local = localWorkspace();
    return { projects: newest(local.projects), deliveries: newest(local.deliveries) };
  }
  const [projects, deliveries] = await Promise.all([
    getDocsFromServer(space(uid)),
    getDocsFromServer(space(uid, "deliveries")),
  ]);
  const records = (value) => newest(value.docs.map((row) => ({ ...row.data(), id: row.id })));
  return { projects: records(projects), deliveries: records(deliveries) };
}

function toProject(draft) {
  const error = validateBrief(draft);
  if (error) throw new Error(error);
  if (draft.photoIds.length > 36 || !draft.photoIds.every(findPhoto)) throw new Error("Pick up to 36 valid photos.");
  return {
    title: draft.title.trim(), target: draft.target, portraits: draft.portraits, wides: draft.wides,
    photoIds: [...new Set(draft.photoIds)],
    updatedAt: new Date().toISOString(),
  };
}

export async function saveProject(uid, draft) {
  const data = toProject(draft);
  const id = draft.id || crypto.randomUUID();
  if (uid) {
    await setDoc(doc(space(uid), id), data);
  } else {
    const workspace = localWorkspace();
    workspace.projects = [{ id, ...data }, ...workspace.projects.filter((item) => item.id !== id)];
    write(workspaceKey, workspace);
  }
  return { id, ...data };
}

export async function deleteProject(uid, id) {
  if (uid) {
    await deleteDoc(doc(space(uid), id));
  } else {
    const workspace = localWorkspace();
    workspace.projects = workspace.projects.filter((item) => item.id !== id);
    write(workspaceKey, workspace);
  }
}

export async function finalizeGallery(uid, draft, publish) {
  const data = toProject(draft);
  const review = getBriefResult(data);
  if (!review.ready) throw new Error("Complete every brief requirement before creating the delivery.");
  if (publish && !uid) throw new Error("Sign in to publish a gallery link.");
  const project = { id: draft.id || crypto.randomUUID(), ...data };
  const deliveryId = crypto.randomUUID();
  const delivery = { ...data, projectId: project.id, public: Boolean(publish) };
  if (uid) {
    const batch = writeBatch(db);
    batch.set(doc(space(uid), project.id), data);
    batch.set(doc(space(uid, "deliveries"), deliveryId), delivery);
    if (publish) batch.set(doc(db, "galleries", deliveryId), {
      title: data.title, photoIds: data.photoIds, ownerId: uid, updatedAt: data.updatedAt,
    });
    await batch.commit();
  } else {
    const workspace = localWorkspace();
    workspace.projects = [project, ...workspace.projects.filter(({ id }) => id !== project.id)];
    workspace.deliveries = [{ id: deliveryId, ...delivery }, ...workspace.deliveries];
    write(workspaceKey, workspace);
  }
  return { project, delivery: { id: deliveryId, ...delivery } };
}

export async function getPublicGallery(id) {
  if (!db) throw new Error("Public galleries require a configured Firebase project.");
  if (!/^[a-f\d-]{36}$/i.test(id)) throw new Error("This gallery link is invalid.");
  const found = await getDocFromServer(doc(db, "galleries", id));
  if (!found.exists()) throw new Error("This gallery is no longer available.");
  const { title, photoIds } = found.data();
  return { title, photoIds };
}

export async function revokeGallery(uid, delivery) {
  const batch = writeBatch(db);
  batch.delete(doc(db, "galleries", delivery.id));
  const { id, ...data } = delivery;
  batch.set(doc(space(uid, "deliveries"), id), { ...data, public: false });
  await batch.commit();
}

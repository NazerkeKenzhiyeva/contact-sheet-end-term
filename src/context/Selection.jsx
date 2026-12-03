import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { defaultBrief, defaultDraft, getBriefResult, practicePicks } from "../../domain/brief.js";
import { readDraft, saveDraft } from "../services/workspace.js";
import { useAuth } from "./Auth.jsx";

const Selection = createContext(null);

function SelectionProvider({ children, uid }) {
  const [draft, setDraft] = useState(() => readDraft(uid));
  const result = useMemo(() => getBriefResult(draft), [draft]);
  useEffect(() => {
    try { saveDraft(uid, draft); } catch { /* an explicit Save reports storage errors */ }
  }, [draft, uid]);
  function toggle(id) {
    setDraft((old) => ({
      ...old,
      photoIds: old.photoIds.includes(id) ? old.photoIds.filter((value) => value !== id)
        : old.photoIds.length < 36 ? [...old.photoIds, id] : old.photoIds,
    }));
  }
  return <Selection.Provider value={{
    draft, setDraft, result, toggle,
    start: () => setDraft({ title: "Untitled selection", ...defaultBrief, photoIds: [] }),
    loadDemo: () => setDraft({ ...defaultDraft, photoIds: practicePicks }),
  }}>{children}</Selection.Provider>;
}

export function AccountSelection({ children }) {
  const { user } = useAuth();
  return <SelectionProvider key={user?.uid || "guest"} uid={user?.uid}>{children}</SelectionProvider>;
}

export const useSelection = () => useContext(Selection);

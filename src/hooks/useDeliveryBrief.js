import { useState } from "react";
import { useAuth } from "../context/Auth.jsx";
import { useSelection } from "../context/Selection.jsx";
import { finalizeGallery, saveProject } from "../services/workspace.js";
import useOnline from "./useOnline.js";

export default function useDeliveryBrief() {
  const { user } = useAuth();
  const online = useOnline();
  const { draft, setDraft, result, toggle } = useSelection();
  const [loading, setLoading] = useState("");
  const [feedback, setFeedback] = useState(null);

  async function save(mode) {
    if (loading) return;
    setLoading(mode);
    setFeedback(null);
    try {
      if (mode === "save") {
        const saved = await saveProject(user?.uid, draft);
        setDraft((current) => current === draft ? { ...current, id: saved.id } : current);
        setFeedback({ text: "Selection saved." });
      } else {
        const published = mode === "publish";
        const { project, delivery } = await finalizeGallery(user?.uid, draft, published);
        setDraft((current) => current === draft ? { ...current, id: project.id } : current);
        setFeedback({ text: published ? "Client gallery published." : "Delivery created.",
          link: (published ? "/g/" : "/deliveries/") + delivery.id });
      }
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setLoading("");
    }
  }

  return { draft, setDraft, result, toggle, save, loading, feedback, signedIn: Boolean(user), online };
}

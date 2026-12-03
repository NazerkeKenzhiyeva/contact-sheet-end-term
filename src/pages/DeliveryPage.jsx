import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import DeliveryGallery from "../components/DeliveryGallery.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import useWorkspace from "../hooks/useWorkspace.js";
import { revokeGallery } from "../services/workspace.js";

export default function DeliveryPage() {
  const { id } = useParams();
  const { data, loading, error, retry, uid } = useWorkspace();
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} retry={retry} />;
  const delivery = data.deliveries.find((record) => record.id === id);
  if (!delivery) return <ErrorState message="This delivery is not in your workspace." />;
  const share = new URL("/g/" + id, window.location.origin).href;
  async function copy() {
    try {
      await navigator.clipboard.writeText(share);
      setMessage("Link copied.");
    } catch {
      setMessage("Copy the gallery URL from the field.");
    }
  }
  async function revoke() {
    setBusy(true);
    setProblem("");
    try {
      await revokeGallery(uid, delivery);
      setMessage("Public link disabled.");
      retry();
    } catch (issue) {
      setProblem(issue.message);
    } finally {
      setBusy(false);
    }
  }
  return <DeliveryGallery title={delivery.title} photoIds={delivery.photoIds}>
    {delivery.public && <div className="share-controls"><label>Shareable link<input readOnly value={share} onFocus={(event) => event.target.select()} /></label>
      <button className="button" onClick={copy}>Copy link</button><Link className="button" to={"/g/" + id}>Open link</Link>
      <button className="text-button" onClick={revoke} disabled={busy}>{busy ? "Disabling…" : "Disable public link"}</button></div>}
    <Link className="back" to="/dashboard">All deliveries</Link>
    {message && <p className="small-copy" role="status">{message}</p>}
    {problem && <ErrorState message={problem} />}
  </DeliveryGallery>;
}

import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icons.jsx";
import { ErrorState } from "./States.jsx";
import useDeliveryBrief from "../hooks/useDeliveryBrief.js";

export default function BriefPanel() {
  const { draft, setDraft, result, toggle, save, loading, feedback, signedIn, online } = useDeliveryBrief();
  const [editing, setEditing] = useState(false);
  const unavailable = Boolean(loading) || (signedIn && !online);
  const progress = Math.min(100, Math.round(result.selected.length / (draft.target || 1) * 100));
  const status = result.error ? "Check settings" : result.ready ? "Ready to deliver" : !result.checks[2].passed
    ? "Needs a wide" : !result.checks[1].passed ? "Needs portraits" : "Review count";
  return <aside id="brief" className="brief" aria-labelledby="brief-title">
    <div className="brief-header">
      <h2 id="brief-title">Delivery brief</h2>
      <button type="button" className="text-button" onClick={() => setEditing(!editing)}>{editing ? "Done" : "Edit"}</button>
    </div>
    <div className="brief-project">
      <p className={"brief-stamp" + (result.ready ? " ready" : "")}>{status}</p>
      <h3>{draft.title || "Untitled selection"}</h3>
    </div>
    {editing && <div className="brief-form">
      <label className="wide-label">Project name<input value={draft.title} maxLength={80}
        onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
      {[["target", "Photos"], ["portraits", "Portraits"], ["wides", "Wide shots"]].map(([field, label]) =>
        <label key={field}>{label}<input type="number" min={field === "target" ? 1 : 0} max="24"
          value={draft[field]} onChange={(event) => setDraft({ ...draft, [field]: Number(event.target.value) })} /></label>)}
    </div>}
    {result.error && <ErrorState message={result.error} />}
    <div className="progress-caption"><strong>{String(result.selected.length).padStart(2, "0")} <span>/ {String(draft.target).padStart(2, "0")}</span></strong><span>Frames picked</span></div>
    <progress max="100" value={progress} aria-label="Selection progress" />
    <div className="checks">{result.checks.slice(1).map(({ label, current, needed, passed }) =>
      <div key={label}><span className={passed ? "check done" : "check pending"}><Icon name={passed ? "check" : "warning"} size={14} /></span>
        <span>{label}</span><strong>{Math.min(current, needed)}/{needed}</strong></div>)}</div>
    <div className={result.ready ? "brief-note ready" : "brief-note"} aria-live="polite">
      <Icon name={result.ready ? "check" : "info"} size={16} />
      <p>{result.ready ? "Ready to deliver." : result.checks[0].current > draft.target ? "Remove photos to reach the requested total."
        : result.checks[2].passed ? "Finish the remaining requirements." : "A wide shot is still missing."}</p>
    </div>
    <div className="brief-actions">
      <button className="button primary" disabled={!result.ready || unavailable} onClick={() => save("finish")}>{loading === "finish" ? "Creating…" : "Create delivery"}</button>
      <button className="button" disabled={Boolean(result.error) || unavailable} onClick={() => save("save")}>{loading === "save" ? "Saving…" : "Save selection"}</button>
      {signedIn && <button className="text-button" disabled={!result.ready || unavailable} onClick={() => save("publish")}>
        {loading === "publish" ? "Publishing…" : "Publish public link"}</button>}
    </div>
    {!online && signedIn && <p className="small-copy">Reconnect to save to your workspace.</p>}
    {feedback?.error && <ErrorState message={feedback.error} />}
    {feedback?.text && <p className="small-copy" role="status">{feedback.text} {feedback.link && <Link to={feedback.link}>Open gallery</Link>}</p>}
    <div className="brief-selected"><h3>Current selects</h3>
      {result.selected.length ? <div className="selected-strip">{result.selected.map((photo) => (
        <button key={photo.id} type="button" onClick={() => toggle(photo.id)} aria-label={"Remove " + photo.filename}>
          <img src={photo.image} alt="" /><span><Icon name="close" size={11} /></span>
        </button>
      ))}</div> : <p className="small-copy">Pick photos to start.</p>}
    </div>
  </aside>;
}

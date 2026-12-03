import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorState, Loading } from "../components/States.jsx";
import { useSelection } from "../context/Selection.jsx";
import useWorkspace from "../hooks/useWorkspace.js";
import { deleteProject } from "../services/workspace.js";
import { findPhoto } from "../../domain/photos.js";

export default function ProjectsPage() {
  const { data, error, loading, retry, uid } = useWorkspace();
  const { setDraft, start, draft } = useSelection();
  const navigate = useNavigate();
  const [pending, setPending] = useState("");
  const [feedback, setFeedback] = useState(null);
  async function remove(project) {
    if (!window.confirm("Delete the selection “" + project.title + "”? Its existing deliveries will be kept.")) return;
    setPending(project.id);
    setFeedback(null);
    try {
      await deleteProject(uid, project.id);
      if (draft.id === project.id) start();
      retry();
      setFeedback({ text: "Selection deleted." });
    } catch (problem) {
      setFeedback({ error: problem.message });
    } finally {
      setPending("");
    }
  }
  return <>
    <header className="page-title"><p className="section-kicker">WORKSPACE</p><h1>My selections</h1>
      <p>{uid ? "Manage your saved shot lists." : "Guest selections are saved in this browser."}</p>
      <button className="button dark" onClick={() => { start(); navigate("/photos"); }}>New selection</button></header>
    {loading && <Loading />}
    {error && <ErrorState message={error} retry={retry} />}
    {feedback?.error && <ErrorState message={feedback.error} />}
    {feedback?.text && <p className="status-box" role="status">{feedback.text}</p>}
    {data && !data.projects.length && <div className="panel"><p>No saved selections yet.</p><Link className="back" to="/photos">Pick photos in the studio</Link></div>}
    <div className="project-grid">{data?.projects.map((project) => {
      const cover = findPhoto(project.photoIds[0]);
      return <article className="panel project" key={project.id}>
        {cover && <img src={cover.image} alt={cover.title} />}
        <h2>{project.title}</h2><p>{project.photoIds.length} / {project.target} photos</p>
        <div className="row-actions"><button className="button primary" onClick={() => { setDraft(project); navigate("/photos"); }}>Edit selection</button>
          <button className="text-button" disabled={Boolean(pending)} onClick={() => remove(project)}>{pending === project.id ? "Deleting…" : "Delete"}</button></div>
      </article>;
    })}</div>
  </>;
}

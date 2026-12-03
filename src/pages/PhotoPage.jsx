import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ErrorState, Loading } from "../components/States.jsx";
import { useSelection } from "../context/Selection.jsx";
import useRequest from "../hooks/useRequest.js";
import { getPhoto } from "../services/photos.js";

export default function PhotoPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const load = useCallback((force) => getPhoto(id, force), [id]);
  const { data, loading, error, retry } = useRequest(load);
  const { draft, toggle } = useSelection();
  return <>
    <Link className="back" to={{ pathname: "/photos", search: state?.search }}>Back to studio</Link>
    {loading && <Loading />}
    {error && <ErrorState message={error} retry={retry} />}
    {data && <article className="detail-grid">
      <img className="detail-image" src={data.image} alt={data.title} />
      <div className="panel page-detail"><p className="section-kicker">{data.shoot}</p><h1>{data.title}</h1>
        <dl>{Object.entries({ Filename: data.filename, Shoot: data.shoot, Framing: data.shot, Orientation: data.orientation,
          Lighting: data.lighting, Tone: data.tone, Location: data.location, Date: data.date }).map(([name, value]) =>
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <button className="button primary" onClick={() => toggle(data.id)} aria-pressed={draft.photoIds.includes(data.id)}>
          {draft.photoIds.includes(data.id) ? "Remove from selection" : "Add to selection"}</button>
      </div>
    </article>}
  </>;
}

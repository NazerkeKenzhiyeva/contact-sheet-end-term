import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Icon from "../components/Icons.jsx";
import PhotoCard from "../components/PhotoCard.jsx";
import BriefPanel from "../components/BriefPanel.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import { useSelection } from "../context/Selection.jsx";
import useDebounce from "../hooks/useDebounce.js";
import useRequest from "../hooks/useRequest.js";
import { getPhotos } from "../services/photos.js";
import { facets } from "../../domain/photos.js";

const filterLabels = [["shoot", "Shoot"], ["orientation", "Orientation"], ["shot", "Framing"], ["lighting", "Lighting"], ["tone", "Tone"]];

export default function StudioPage() {
  const [params, setParams] = useSearchParams();
  const [advanced, setAdvanced] = useState(false);
  const { draft, toggle, start, loadDemo } = useSelection();
  const search = params.get("q") || "";
  const debounced = useDebounce(search);
  const query = new URLSearchParams(params);
  if (debounced) query.set("q", debounced);
  else query.delete("q");
  query.sort();
  const requestQuery = query.toString();
  const load = useCallback((force) => getPhotos(requestQuery, force), [requestQuery]);
  const { data, loading, error, retry } = useRequest(load);
  const hasAdvanced = filterLabels.slice(2).some(([name]) => params.get(name));

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key === "q" });
  }

  return <>
    <section className="intro">
      <div><p className="section-kicker">PHOTO SELECTION STUDIO</p><h1>Find the final <em>cut.</em></h1>
        <p className="lede">Choose your best frames. Check them against the brief. Deliver one clean gallery.</p></div>
      <div className="intro-actions"><button type="button" className="button" onClick={loadDemo}>Try demo picks</button>
        <button type="button" className="button dark" onClick={start}><Icon name="plus" /> New selection</button></div>
    </section>
    <div className="studio-grid">
      <section className="library" aria-label="Photo library">
        <div className="library-title"><h2>Photo library</h2>{data && <span>{data.total} photos</span>}</div>
        <div className="toolbar">
          <label className="search-bar"><Icon name="search" />
            <input type="search" aria-label="Search photos" placeholder="Search photos…" value={search} onChange={(event) => change("q", event.target.value)} />
          </label>
          {filterLabels.slice(0, 2).map(([name, label]) => <select key={name} aria-label={label}
            value={params.get(name) || ""} onChange={(event) => change(name, event.target.value)}>
            <option value="">All {label.toLowerCase()}s</option>
            {facets[name].map((value) => <option key={value}>{value}</option>)}
          </select>)}
          <button className="button filter-toggle" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>
            <Icon name="filters" /> Filters{hasAdvanced ? " •" : ""}</button>
        </div>
        {advanced && <div className="advanced">
          {filterLabels.slice(2).map(([name, label]) => <label key={name}>{label}<select value={params.get(name) || ""}
            onChange={(event) => change(name, event.target.value)}>
            <option value="">All</option>{facets[name].map((value) => <option key={value}>{value}</option>)}
          </select></label>)}
          <label>Sort<select value={params.get("sort") || ""} onChange={(event) => change("sort", event.target.value)}>
            <option value="">Shoot order</option><option value="name">Filename</option><option value="recent">Newest shoot</option>
          </select></label>
          <label>Per page<select value={params.get("size") || "12"} onChange={(event) => change("size", event.target.value)}>
            {[9, 12, 24].map((size) => <option key={size}>{size}</option>)}
          </select></label>
          <button className="text-button" onClick={() => setParams({})}>Clear filters</button>
        </div>}
        {loading && <Loading />}
        {error && <ErrorState message={error} retry={retry} />}
        {data && (data.items.length ? <div className="photo-grid">
          {data.items.map((photo) => <PhotoCard key={photo.id} photo={photo} selected={draft.photoIds.includes(photo.id)} onToggle={() => toggle(photo.id)} />)}
        </div> : <p className="status-box">No photos match these filters.</p>)}
        {data?.pages > 1 && <nav className="pagination" aria-label="Photo pages">
          <button className="button" disabled={data.page <= 1} onClick={() => change("page", String(data.page - 1))}>Previous</button>
          <span>{data.page} of {data.pages}</span>
          <button className="button" disabled={data.page >= data.pages} onClick={() => change("page", String(data.page + 1))}>Next</button>
        </nav>}
      </section>
      <BriefPanel />
    </div>
  </>;
}

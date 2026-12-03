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
import { facets, shoots } from "../../domain/photos.js";

const filterLabels = [["shoot", "Shoot"], ["orientation", "Orientation"], ["shot", "Framing"], ["lighting", "Lighting"], ["tone", "Tone"]];
const shootNotes = {
  "after-hours": "Cobalt streetwear, late trains, and concrete light.",
  "first-light": "Coastal paths and soft light just after sunrise.",
  "studio-objects": "Colour and shape in a studio still life.",
  "blue-hour": "Street portraits in the last light of the evening.",
};
const shootDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function StudioPage() {
  const [params, setParams] = useSearchParams();
  const [advanced, setAdvanced] = useState(false);
  const { draft, result, toggle, start, loadDemo } = useSelection();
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
  const singleShoot = result.selected.length && result.selected.every((photo) => photo.shoot === result.selected[0].shoot)
    ? result.selected[0].shoot : "";
  const shoot = shoots.find(({ name }) => name === (params.get("shoot") || singleShoot));

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key === "q" });
  }

  return <>
    <section className="intro" aria-labelledby="shoot-title">
      <div>
        <p className="collection">{shoot ? `Editorial / Set ${String(shoots.indexOf(shoot) + 1).padStart(2, "0")}` : "Photo selection studio"}</p>
        <h1 id="shoot-title">{shoot?.name || "The studio"}</h1>
        <p className="lede">{shoot ? shootNotes[shoot.key] : "Edit a shoot and review the selection against your delivery brief."}</p>
      </div>
      <div className="intro-tools">
        {shoot && <dl className="shoot-notes"><div><dt>Session</dt><dd>{shootDate.format(new Date(shoot.date))}</dd></div>
          <div><dt>Location</dt><dd>{shoot.location}</dd></div></dl>}
        <div className="intro-actions"><button type="button" className="button" onClick={loadDemo}>Try demo picks</button>
          <button type="button" className="button dark" onClick={start}><Icon name="plus" /> New selection</button></div>
      </div>
    </section>
    <a className="brief-jump text-button" href="#brief">Delivery brief · {result.selected.length} / {draft.target} picked</a>
    <div className="studio-grid">
      <section className="library" aria-labelledby="library-title">
        <div className="library-title">
          <div><h2 id="library-title">The contact sheet</h2><p>{params.get("shoot") || "Photo library"}</p></div>
          {data && <span>{data.total} {data.total === 1 ? "frame" : "frames"}</span>}
        </div>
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

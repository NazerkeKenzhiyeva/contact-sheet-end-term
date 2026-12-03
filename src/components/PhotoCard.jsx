import { Link, useLocation } from "react-router-dom";
import Icon from "./Icons.jsx";

export default function PhotoCard({ photo, selected, onToggle }) {
  const { search } = useLocation();
  const frame = photo.filename.slice(-6, -4);
  return <article className={"photo-card" + (selected ? " selected" : "")}>
    <div className="photo-wrap">
      <Link to={"/photos/" + photo.id} state={{ search }} aria-label={"Open " + photo.filename}>
        <img src={photo.image} alt={photo.shoot + ", " + photo.title} loading="lazy" />
      </Link>
      <button type="button" className="pick" onClick={onToggle} aria-pressed={selected}
        aria-label={(selected ? "Remove " : "Select ") + photo.filename}>
        <Icon name={selected ? "check" : "plus"} size={17} />
      </button>
      {selected && <span className="select-mark" aria-hidden="true">Select</span>}
    </div>
    <div className="photo-caption" title={photo.filename}>
      <span className="frame-number">{frame}</span><span>{photo.shoot} · {photo.shot}</span>
    </div>
  </article>;
}

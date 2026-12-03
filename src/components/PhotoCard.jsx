import { Link } from "react-router-dom";
import Icon from "./Icons.jsx";

export default function PhotoCard({ photo, selected, onToggle }) {
  return <article className={"photo-card" + (selected ? " selected" : "")}>
    <div className="photo-wrap">
      <Link to={"/photos/" + photo.id} aria-label={"Open " + photo.filename}>
        <img src={photo.image} alt={photo.shoot + ", " + photo.title} loading="lazy" />
      </Link>
      <button type="button" className="pick" onClick={onToggle} aria-pressed={selected}
        aria-label={(selected ? "Remove " : "Select ") + photo.filename}>
        <Icon name={selected ? "check" : "plus"} size={17} />
      </button>
    </div>
    <div className="photo-caption"><strong>{photo.filename}</strong><span>{photo.shot} · {photo.orientation}</span></div>
  </article>;
}

import { Link, Navigate, useLocation } from "react-router-dom";
import { findPhoto, shoots } from "../../domain/photos.js";

const coverIds = [1, 27, 51, 78];

export default function HomePage() {
  const { search } = useLocation();
  if (search) return <Navigate to={{ pathname: "/photos", search }} replace />;

  return <>
    <section className="intro home-intro">
      <div>
        <h1>Contact Sheet</h1>
        <p className="lede">Pick the strongest frames from a shoot, check your edit against the brief, and deliver a gallery.</p>
      </div>
      <Link className="button dark" to="/photos">Open the studio</Link>
    </section>
    <section className="library" aria-labelledby="shoots-title">
      <div className="library-title"><h2 id="shoots-title">Browse by shoot</h2></div>
      <div className="photo-grid home-shoots">
        {shoots.map((shoot, index) => {
          const cover = findPhoto(coverIds[index]);
          return <Link className="home-shoot" key={shoot.key}
            to={{ pathname: "/photos", search: new URLSearchParams({ shoot: shoot.name }).toString() }}>
            <img src={cover.image} alt="" width="440" height="360" />
            <span>{shoot.name}</span>
          </Link>;
        })}
      </div>
    </section>
  </>;
}

import { findPhoto } from "../../domain/photos.js";

export default function DeliveryGallery({ title, photoIds, children }) {
  const photos = photoIds.map(findPhoto).filter(Boolean);
  return <>
    <header className="page-title"><p className="section-kicker">CLIENT GALLERY</p><h1>{title}</h1>
      <p>{photos.length} delivered photographs</p>{children}</header>
    <div className="delivery-grid">{photos.map((photo) => <figure key={photo.id}>
      <a href={photo.image} target="_blank" rel="noreferrer" aria-label={"Open " + photo.filename}>
        <img src={photo.image} alt={photo.shoot + ", " + photo.title} loading="lazy" />
      </a>
      <figcaption>{photo.filename}</figcaption>
    </figure>)}</div>
  </>;
}

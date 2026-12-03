import { Link } from "react-router-dom";

export default function DeliveryList({ deliveries }) {
  if (!deliveries.length) return <p className="small-copy">Deliveries from completed briefs will appear here.</p>;
  return <ul className="record-list">{deliveries.map((delivery) => <li key={delivery.id}>
    <div><strong>{delivery.title}</strong><p>{delivery.photoIds.length} photos · {new Date(delivery.updatedAt).toLocaleDateString()}</p></div>
    <div className="row-actions">{delivery.public && <span className="badge">Public link</span>}
      <Link className="button" to={"/deliveries/" + delivery.id}>Open delivery</Link></div>
  </li>)}</ul>;
}

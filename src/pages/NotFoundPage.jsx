import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return <section className="page-title"><p className="section-kicker">404</p><h1>Out of frame.</h1>
    <p>We couldn’t find that page.</p><Link className="button primary" to="/photos">Return to studio</Link>
  </section>;
}

import { Link } from "react-router-dom";
export default function AboutPage() {
  return <article className="page-title prose"><p className="section-kicker">ABOUT</p><h1>From shoot to delivery.</h1>
    <p>Contact Sheet is a photo selection workspace. It checks a handpicked edit against a client's required number of photographs, portraits and wide shots.</p>
    <p>Try the fictional shoots as a guest. Local selections are stored in your browser. An account lets you save to your own cloud workspace and explicitly publish a gallery link.</p>
    <p>Previously viewed photo responses and images are available offline after the app has cached them. Account sync and public sharing require a connection.</p>
    <Link className="button primary" to="/photos">Open the studio</Link>
  </article>;
}

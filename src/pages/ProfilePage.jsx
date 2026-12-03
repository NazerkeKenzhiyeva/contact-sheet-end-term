import { Link } from "react-router-dom";
import DeliveryList from "../components/DeliveryList.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import { useAuth } from "../context/Auth.jsx";
import useWorkspace from "../hooks/useWorkspace.js";

export default function ProfilePage() {
  const { user } = useAuth();
  const { data, loading, error, retry } = useWorkspace();
  return <>
    <header className="page-title"><p className="section-kicker">ACCOUNT</p><h1>My profile</h1><p>Signed in as <strong>{user.email}</strong></p>
      <Link className="button" to="/projects">Manage selections</Link></header>
    <section className="panel"><h2>Delivery history</h2>
      {loading && <Loading />}{error && <ErrorState message={error} retry={retry} />}
      {data && <DeliveryList deliveries={data.deliveries} />}
    </section>
  </>;
}

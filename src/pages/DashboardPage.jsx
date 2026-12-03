import { useMemo, useState } from "react";
import DeliveryList from "../components/DeliveryList.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import useWorkspace from "../hooks/useWorkspace.js";
import { getBriefResult } from "../../domain/brief.js";
import { findPhoto, shoots } from "../../domain/photos.js";

function counts(photos, key) {
  const totals = new Map();
  for (const photo of photos) totals.set(photo[key], (totals.get(photo[key]) || 0) + 1);
  return Array.from(totals).sort((a, b) => b[1] - a[1]);
}

function Breakdown({ title, rows }) {
  return <section className="panel"><h2>{title}</h2>{rows.length ? <ul className="bars">
    {rows.map(([name, total]) => <li key={name}>
      <span>{name}</span><meter value={total} min="0" max={rows[0][1]} aria-label={name} /><strong>{total}</strong>
    </li>)}</ul> : <p className="small-copy">No matching photos have been delivered yet.</p>}</section>;
}

export default function DashboardPage() {
  const { data, loading, error, retry } = useWorkspace();
  const [shoot, setShoot] = useState("");
  const summary = useMemo(() => {
    if (!data) return null;
    const matches = (id) => !shoot || findPhoto(id)?.shoot === shoot;
    const projects = data.projects.filter((project) => !shoot || project.photoIds.some(matches));
    const deliveries = data.deliveries.filter((delivery) => !shoot || delivery.photoIds.some(matches));
    const photos = deliveries.flatMap(({ photoIds }) => photoIds.filter(matches).map(findPhoto).filter(Boolean));
    return {
      deliveries, stats: [
        ["Saved selections", projects.length],
        ["Briefs complete", projects.filter((project) => getBriefResult(project).ready).length],
        ["Completed deliveries", deliveries.length],
        ["Photos delivered", photos.length],
      ],
      byShoot: counts(photos, "shoot"), byShot: counts(photos, "shot"),
    };
  }, [data, shoot]);
  return <>
    <header className="page-title"><p className="section-kicker">WORKSPACE</p><h1>Dashboard</h1>
      <label className="dashboard-filter">Filter by shoot<select value={shoot} onChange={(event) => setShoot(event.target.value)}>
        <option value="">All shoots</option>{shoots.map(({ name }) => <option key={name}>{name}</option>)}
      </select></label></header>
    {loading && <Loading />}
    {error && <ErrorState message={error} retry={retry} />}
    {summary && <>
      <div className="statistics">{summary.stats.map(([label, value]) => <section className="panel" key={label}><strong>{value}</strong><span>{label}</span></section>)}</div>
      <div className="breakdowns"><Breakdown title="Delivered by shoot" rows={summary.byShoot} /><Breakdown title="Delivered by framing" rows={summary.byShot} /></div>
      <section className="panel"><h2>Deliveries</h2><DeliveryList deliveries={summary.deliveries} /></section>
    </>}
  </>;
}

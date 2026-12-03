export function Loading() {
  return <p className="status-box" role="status">Loading…</p>;
}

export function ErrorState({ message, retry }) {
  return <div className="status-box error" role="alert">
    <p>{message}</p>{retry && <button className="button" onClick={retry}>Try again</button>}
  </div>;
}

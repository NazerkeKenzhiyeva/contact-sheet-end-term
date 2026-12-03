import { useSyncExternalStore } from "react";

function subscribe(update) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}

const getSnapshot = () => navigator.onLine;
export default function useOnline() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

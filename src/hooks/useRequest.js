import { useCallback, useEffect, useState } from "react";

export default function useRequest(load) {
  const [result, setResult] = useState(null);
  const [request, setRequest] = useState(null);
  const attempt = request?.load === load ? request.number : 0;
  const retry = useCallback(() => setRequest((previous) => ({
    load, number: previous?.load === load ? previous.number + 1 : 1,
  })), [load]);
  useEffect(() => {
    let active = true;
    load(attempt > 0).then(
      (data) => { if (active) setResult({ load, attempt, data, error: "" }); },
      (error) => { if (active) setResult({ load, attempt, data: null, error: error.message }); },
    );
    return () => { active = false; };
  }, [load, attempt]);
  const current = result?.load === load && result.attempt === attempt;
  return { data: current ? result.data : null, error: current ? result.error : "", loading: !current, retry };
}

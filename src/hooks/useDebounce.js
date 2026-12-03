import { useEffect, useState } from "react";

export default function useDebounce(value, delay = 300) {
  const [output, setOutput] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setOutput(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return output;
}

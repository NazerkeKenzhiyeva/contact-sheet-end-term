import { useEffect, useState } from "react";

export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);
  useEffect(() => {
    function capture(event) {
      event.preventDefault();
      setPrompt(event);
    }
    const clear = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", clear);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);
  if (!prompt) return null;
  return <button className="text-button" onClick={() => {
    setPrompt(null);
    prompt.prompt().catch(() => {});
  }}>Install</button>;
}

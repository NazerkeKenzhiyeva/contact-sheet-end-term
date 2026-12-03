import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/Auth.jsx";
import { ErrorState, Loading } from "./States.jsx";

const specialCharacters = "^$*.[]{}()?\"!@#%&/\\,><':;|_~";
const passwordHint = "Use at least 8 characters, one number and one special character.";

export default function AuthForm({ signup = false }) {
  const auth = useAuth();
  const { state } = useLocation();
  const destination = typeof state?.from === "string" && /^\/(?!\/)/.test(state.from) ? state.from : "/profile";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (auth.loading) return <Loading />;
  if (auth.user) return <Navigate to={destination} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const email = values.get("email").trim();
    const password = values.get("password");
    setError("");
    if (signup && (password.length < 8 || !/\d/.test(password) || ![...password].some((char) => specialCharacters.includes(char)))) {
      setError(passwordHint);
      return;
    }
    if (signup && password !== values.get("confirm")) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await (signup ? auth.signup(email, password) : auth.login(email, password));
    } catch (problem) {
      const messages = {
        "auth/invalid-credential": "That email and password combination did not work.",
        "auth/email-already-in-use": "This email already has an account. Sign in instead.",
        "auth/network-request-failed": "The connection dropped. Try again when you're online.",
        "auth/operation-not-allowed": "Email sign-in is disabled for this Firebase project.",
        "auth/password-does-not-meet-requirements": passwordHint,
      };
      setError(messages[problem.code] || problem.message || "Could not open your account.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel auth-card">
    <p className="eyebrow">YOUR WORKSPACE</p><h1>{signup ? "Join the studio." : "Welcome back."}</h1>
    <p>Save private photo selections and publish client galleries.</p>
    {(!auth.configured || auth.error) && <ErrorState message={auth.error || "Accounts require Firebase configuration. You can still try the studio as a guest."} />}
    <form className="form" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required /></label>
      {signup && <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required /></label>}
      {error && <ErrorState message={error} />}
      <button className="button primary" disabled={busy || !auth.configured}>{busy ? "Working…" : signup ? "Create account" : "Sign in"}</button>
    </form>
    <Link className="text-button" state={state} to={signup ? "/login" : "/signup"}>{signup ? "Already have an account? Sign in" : "New to the studio? Create an account"}</Link>
  </section>;
}

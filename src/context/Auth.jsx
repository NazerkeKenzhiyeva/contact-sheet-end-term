import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../services/firebase.js";

const AuthContext = createContext(null);
const requireAuth = () => {
  if (!auth) throw new Error("Accounts are unavailable until Firebase is configured for this deployment.");
  return auth;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, loading: Boolean(auth), error: "" });
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth,
      (user) => setSession({ user, loading: false, error: "" }),
      () => setSession({ user: null, loading: false, error: "Could not restore your session." }),
    );
  }, []);
  const value = useMemo(() => ({
    ...session,
    configured: Boolean(auth),
    login: (email, password) => signInWithEmailAndPassword(requireAuth(), email, password),
    signup: (email, password) => createUserWithEmailAndPassword(requireAuth(), email, password),
    logout: () => signOut(requireAuth()),
  }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

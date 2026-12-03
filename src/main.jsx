import { Suspense, lazy, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import InstallButton from "./components/InstallButton.jsx";
import { ErrorState, Loading } from "./components/States.jsx";
import { AuthProvider, useAuth } from "./context/Auth.jsx";
import { AccountSelection } from "./context/Selection.jsx";
import useOnline from "./hooks/useOnline.js";
import HomePage from "./pages/HomePage.jsx";
import "./styles.css";

const Studio = lazy(() => import("./pages/StudioPage.jsx"));
const Photo = lazy(() => import("./pages/PhotoPage.jsx"));
const Projects = lazy(() => import("./pages/ProjectsPage.jsx"));
const Dashboard = lazy(() => import("./pages/DashboardPage.jsx"));
const Delivery = lazy(() => import("./pages/DeliveryPage.jsx"));
const Gallery = lazy(() => import("./pages/PublicGalleryPage.jsx"));
const Profile = lazy(() => import("./pages/ProfilePage.jsx"));
const Login = lazy(() => import("./pages/LoginPage.jsx"));
const Signup = lazy(() => import("./pages/SignupPage.jsx"));
const About = lazy(() => import("./pages/AboutPage.jsx"));
const NotFound = lazy(() => import("./pages/NotFoundPage.jsx"));

function Layout() {
  const { user, loading, logout } = useAuth();
  const online = useOnline();
  const [error, setError] = useState("");
  return <>
    <header className="site-header"><div className="shell nav-inner">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true" /> Contact Sheet</Link>
      <nav aria-label="Main navigation"><NavLink to="/photos">Studio</NavLink><NavLink to="/projects">My selections</NavLink>
        <NavLink to="/dashboard">Dashboard</NavLink><NavLink to="/about">About</NavLink></nav>
      <div className="account-actions">
        <span className={"connection" + (online ? "" : " offline")} role="status">{online ? "Online" : "Offline"}</span>
        {!loading && (user ? <><NavLink to="/profile">Profile</NavLink><button className="text-button"
          onClick={() => logout().catch((problem) => setError(problem.message))}>Sign out</button></>
          : <NavLink className="button sign-in" to="/login">Sign in</NavLink>)}
      </div>
    </div></header>
    <main className="shell">
      {error && <ErrorState message={error} />}
      <Suspense fallback={<Loading />}><Outlet /></Suspense>
    </main>
    <footer className="shell site-footer"><span>Contact Sheet</span><InstallButton /></footer>
  </>;
}

function Protected() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

createRoot(document.getElementById("root")).render(<AuthProvider><AccountSelection><BrowserRouter><Routes>
  <Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="photos" element={<Studio />} />
    <Route path="photos/:id" element={<Photo />} />
    <Route path="projects" element={<Projects />} />
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="deliveries/:id" element={<Delivery />} />
    <Route path="g/:id" element={<Gallery />} />
    <Route path="about" element={<About />} />
    <Route path="login" element={<Login />} />
    <Route path="signup" element={<Signup />} />
    <Route element={<Protected />}><Route path="profile" element={<Profile />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Route>
</Routes></BrowserRouter></AccountSelection></AuthProvider>);

registerSW();

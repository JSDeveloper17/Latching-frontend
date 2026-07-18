import React, { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import AuthPage from "./pages/AuthPage.jsx";
import FlipkartSettingsPage from "./pages/FlipkartSettingsPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import JobHistoryPage from "./pages/JobHistoryPage.jsx";
import LatchingPage from "./pages/LatchingPage.jsx";

function getInitialPage() {
  if (window.location.pathname === "/latching") return "latching";
  if (window.location.pathname === "/settings/flipkart") return "flipkart-settings";
  if (window.location.pathname === "/jobs") return "jobs";
  if (window.location.pathname === "/login") return "login";
  if (window.location.pathname === "/signup") return "signup";
  return "landing";
}

function pathForPage(target) {
  if (target === "latching") return "/latching";
  if (target === "flipkart-settings") return "/settings/flipkart";
  if (target === "jobs") return "/jobs";
  if (target === "login") return "/login";
  if (target === "signup") return "/signup";
  return "/";
}

export default function App() {
  const [page, setPage] = useState(getInitialPage);
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const pageRef = useRef(page);
  const navigationBlockerRef = useRef(null);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      try {
        const response = await api.get("/auth/me");
        if (isMounted) setUser(response.data.user);
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsAuthLoading(false);
      }
    }

    loadCurrentUser();
    return () => {
      isMounted = false;
    };
  }, []);

  const performNavigate = useCallback((target) => {
    const path = pathForPage(target);
    window.history.pushState(null, "", path);
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigate = useCallback(
    (target) => {
      const resolvedTarget = ["latching", "flipkart-settings", "jobs"].includes(target) && !user ? "login" : target;

      if (navigationBlockerRef.current && resolvedTarget !== pageRef.current) {
        navigationBlockerRef.current(() => performNavigate(resolvedTarget));
        return;
      }

      performNavigate(resolvedTarget);
    },
    [performNavigate, user]
  );

  const registerNavigationBlocker = useCallback((blocker) => {
    navigationBlockerRef.current = blocker;
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const target = getInitialPage();
      const resolvedTarget = ["latching", "flipkart-settings", "jobs"].includes(target) && !user ? "login" : target;

      if (navigationBlockerRef.current && pageRef.current === "latching") {
        window.history.pushState(null, "", "/latching");
        navigationBlockerRef.current(() => performNavigate(resolvedTarget));
        return;
      }

      setPage(resolvedTarget);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [performNavigate, user]);

  useEffect(() => {
    if (!isAuthLoading && ["latching", "flipkart-settings", "jobs"].includes(page) && !user) {
      performNavigate("login");
    }
  }, [isAuthLoading, page, performNavigate, user]);

  async function logout() {
    await api.post("/auth/logout").catch(() => {});
    setUser(null);
    performNavigate("landing");
  }

  function handleAuthSuccess(nextUser) {
    setUser(nextUser);
    performNavigate("latching");
  }

if (isAuthLoading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink text-slate-100">
        <div className="absolute inset-0 bg-mesh-radial opacity-60" />
        <div className="absolute inset-0 grid-overlay opacity-30" />
        <div className="card-shine glass relative rounded-2xl p-8 text-center shadow-soft">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow animate-pulse-ring">
            <span className="font-display font-bold">L</span>
          </span>
          <p className="mt-5 font-display text-sm font-semibold uppercase tracking-[0.18em] text-brand-200">LatchOps</p>
          <p className="mt-2 text-slate-300">Checking your secure session...</p>
        </div>
      </main>
    );
  }

  if (page === "login" || page === "signup") {
    return <AuthPage mode={page} onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
  }

  if (page === "latching" && user) {
    return (
      <LatchingPage
        onNavigate={navigate}
        registerNavigationBlocker={registerNavigationBlocker}
        user={user}
        onLogout={logout}
      />
    );
  }

  if (page === "flipkart-settings" && user) {
    return <FlipkartSettingsPage onNavigate={navigate} user={user} onLogout={logout} />;
  }

  if (page === "jobs" && user) {
    return <JobHistoryPage onNavigate={navigate} user={user} onLogout={logout} />;
  }

  return <LandingPage onNavigate={navigate} />;
}

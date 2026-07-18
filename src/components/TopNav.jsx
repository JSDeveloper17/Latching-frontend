import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { History, Layers3, LogOut, Menu, Settings, X, Zap } from "lucide-react";

const NAV_ITEMS = [
  { key: "latching", label: "Latching", icon: Zap },
  { key: "flipkart-settings", label: "Settings", icon: Settings },
  { key: "jobs", label: "History", icon: History }
];

function UserAvatar({ email }) {
  const initials = (email || "?")
    .split("@")[0]
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-300 to-iris-500 text-sm font-bold text-ink shadow-glow">
      {initials}
    </span>
  );
}

export default function TopNav({ user, activePage, onNavigate, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function onKey(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function go(target) {
    setMobileOpen(false);
    setMenuOpen(false);
    onNavigate(target);
  }

  function handleLogout() {
    setMobileOpen(false);
    setMenuOpen(false);
    onLogout();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          onClick={() => go("latching")}
          className="group flex items-center gap-3 rounded-lg text-left focus-ring"
          aria-label="Go to latching workspace"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow transition-transform duration-300 group-hover:scale-105">
            <Layers3 size={20} />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-wide text-white">LatchOps</span>
            <span className="block text-[11px] uppercase tracking-[0.16em] text-slate-400">Flipkart automation</span>
          </span>
        </button>

        {/* Desktop nav links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => go(item.key)}
                className={`focus-ring relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-premium ${
                  active
                    ? "text-white"
                    : "text-slate-300 hover:text-white"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <item.icon size={17} className={active ? "text-brand-300" : "text-slate-400"} />
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-lg border border-brand-300/30 bg-brand-300/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* User menu + actions */}
        <div className="flex items-center gap-2">
          <div className="relative hidden md:block" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="focus-ring flex items-center gap-3 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-3 text-left transition-premium hover:border-brand-300/30 hover:bg-brand-300/[0.04]"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuId}
            >
              <UserAvatar email={user?.email} />
              <span className="leading-tight">
                <span className="block text-[10px] uppercase tracking-wider text-slate-500">Signed in</span>
                <span className="block max-w-[180px] truncate text-sm font-semibold text-white">{user?.email || "User"}</span>
              </span>
            </button>

            <AnimatePresence>
              {menuOpen ? (
                <motion.div
                  id={menuId}
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="glass absolute right-0 mt-2 w-64 overflow-hidden rounded-xl p-2 shadow-soft"
                >
                  <div className="flex items-center gap-3 rounded-lg px-3 py-3">
                    <UserAvatar email={user?.email} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{user?.name || user?.email || "User"}</p>
                      <p className="truncate text-xs text-slate-400">{user?.email}</p>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-line" />
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.key}
                      role="menuitem"
                      onClick={() => go(item.key)}
                      className={`focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-premium ${
                        activePage === item.key
                          ? "bg-brand-300/10 text-white"
                          : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <item.icon size={17} className={activePage === item.key ? "text-brand-300" : "text-slate-500"} />
                      {item.label}
                    </button>
                  ))}
                  <div className="my-1 h-px bg-line" />
                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-200 transition-premium hover:bg-rose-500/10"
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="focus-ring inline-flex items-center justify-center rounded-lg border border-line bg-white/[0.03] p-2.5 text-slate-200 transition hover:border-brand-300/30 hover:text-white md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-line bg-ink/95 backdrop-blur-xl md:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6" aria-label="Mobile">
              <div className="mb-2 flex items-center gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-3">
                <UserAvatar email={user?.email} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{user?.name || user?.email || "User"}</p>
                  <p className="truncate text-xs text-slate-400">{user?.email}</p>
                </div>
              </div>
              {NAV_ITEMS.map((item) => {
                const active = activePage === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => go(item.key)}
                    className={`focus-ring flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-premium ${
                      active
                        ? "border border-brand-300/30 bg-brand-300/10 text-white"
                        : "border border-transparent text-slate-300 hover:bg-white/[0.04] hover:text-white"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon size={18} className={active ? "text-brand-300" : "text-slate-400"} />
                    {item.label}
                    {active ? (
                      <span className="ml-auto flex h-2 w-2 rounded-full bg-brand-300" />
                    ) : null}
                  </button>
                );
              })}
              <div className="my-1 h-px bg-line" />
              <button
                onClick={handleLogout}
                className="focus-ring flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-rose-200 transition hover:bg-rose-500/10"
              >
                <LogOut size={18} />
                Log out
              </button>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
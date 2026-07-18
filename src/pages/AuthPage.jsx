import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Layers3, Loader2, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { api } from "../api.js";
import PrimaryButton from "../components/PrimaryButton.jsx";

function apiErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

export default function AuthPage({ mode, onAuthSuccess, onNavigate }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = isSignup ? "Create your LatchOps account" : "Welcome back";
  const subtitle = isSignup
    ? "Set up a secure workspace before connecting your Flipkart seller account."
    : "Sign in to access your protected latching workspace.";

  const alternate = useMemo(
    () =>
      isSignup
        ? { label: "Already have an account?", action: "Sign in", target: "login" }
        : { label: "New to LatchOps?", action: "Create account", target: "signup" },
    [isSignup]
  );

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const payload = isSignup
        ? form
        : {
            email: form.email,
            password: form.password
          };
      const response = await api.post(isSignup ? "/auth/signup" : "/auth/login", payload);
      onAuthSuccess(response.data.user);
    } catch (authError) {
      setError(apiErrorMessage(authError, isSignup ? "Unable to create account." : "Unable to sign in."));
    } finally {
      setIsSubmitting(false);
    }
  }

  const highlights = [
    "Workspace secured with your own credentials",
    "Connect one verified Flipkart seller account",
    "Full visibility on every latching run"
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="absolute inset-0 aurora-orbs" />
      <div className="absolute inset-0 grid-overlay opacity-30" />

      <section className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-5 py-12 sm:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <button
              onClick={() => onNavigate("landing")}
              className="group flex items-center gap-3 rounded-lg text-left focus-ring"
              aria-label="Go to home"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow transition-transform duration-300 group-hover:scale-105">
                <Layers3 size={21} />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-sm font-bold tracking-wide text-white">LatchOps</span>
                <span className="block text-[11px] uppercase tracking-[0.16em] text-slate-400">Flipkart automation</span>
              </span>
            </button>

            <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-4 py-1.5 text-xs font-medium text-brand-200">
              <Sparkles size={14} />
              {isSignup ? "Your workspace, secured in seconds" : "Secure access to your runs"}
            </span>
            <h1 className="mt-6 max-w-xl font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Multi-user latching starts with a <span className="text-gradient">secure account</span>.
            </h1>
            <p className="mt-5 max-w-xl leading-8 text-slate-300">
              Keep every latching job tied to your team, with clear settings and history just one click away after you sign in.
            </p>

            <ul className="mt-8 space-y-3">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-sm text-slate-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-300/25 bg-brand-300/10 text-brand-200">
                    <ShieldCheck size={15} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.form
            onSubmit={submit}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="card-shine glass relative overflow-hidden rounded-2xl p-6 shadow-soft sm:p-8"
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-300/15 blur-3xl" />
            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-ink shadow-glow">
                <LockKeyhole size={24} />
              </span>
              <h2 className="mt-6 font-display text-3xl font-semibold text-white">{title}</h2>
              <p className="mt-3 leading-7 text-slate-300">{subtitle}</p>

              <div className="mt-7 space-y-4">
                {isSignup ? (
                  <label className="block">
                    <span className="text-sm font-medium text-slate-300">Name</span>
                    <span className="field-input mt-2 flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
                      <UserRound className="text-slate-500" size={18} />
                      <input
                        value={form.name}
                        onChange={(event) => updateField("name", event.target.value)}
                        className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
                        placeholder="Catalog operator"
                        autoComplete="name"
                      />
                    </span>
                  </label>
                ) : null}

                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Email</span>
                  <span className="field-input mt-2 flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
                    <Mail className="text-slate-500" size={18} />
                    <input
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
                      placeholder="you@company.com"
                      autoComplete="email"
                      type="email"
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Password</span>
                  <span className="field-input mt-2 flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
                    <LockKeyhole className="text-slate-500" size={18} />
                    <input
                      value={form.password}
                      onChange={(event) => updateField("password", event.target.value)}
                      className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
                      placeholder="At least 8 characters"
                      type="password"
                      autoComplete={isSignup ? "new-password" : "current-password"}
                    />
                  </span>
                </label>
              </div>

              <AnimatePresence>
                {error ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-5 flex gap-3 rounded-xl border border-rose-300/30 bg-rose-500/10 p-4 text-sm text-rose-100"
                  >
                    <AlertCircle className="shrink-0" size={18} />
                    <span>{error}</span>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <PrimaryButton disabled={isSubmitting} icon={isSubmitting ? Loader2 : ArrowRight} className="mt-7 w-full">
                {isSubmitting ? "Please wait" : isSignup ? "Create account" : "Sign in"}
              </PrimaryButton>

              <p className="mt-6 text-center text-sm text-slate-400">
                {alternate.label}{" "}
                <button
                  type="button"
                  onClick={() => onNavigate(alternate.target)}
                  className="font-semibold text-brand-200 transition hover:text-brand-100"
                >
                  {alternate.action}
                </button>
              </p>
            </div>
          </motion.form>
        </div>
      </section>
    </main>
  );
}
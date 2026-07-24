import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  User
} from "lucide-react";
import { api } from "../api.js";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TopNav from "../components/TopNav.jsx";

// The backend verifies Flipkart credentials by launching a real browser via
// Selenium, which routinely takes 50s+ and can take up to the backend's
// FLIPKART_VERIFICATION_TIMEOUT_MS (240s). The shared axios client times out at
// 30s, which is far too short for this one call, so we give it a longer window.
const FLIPKART_CONNECT_TIMEOUT_MS = 250000;

function apiErrorMessage(error, fallback) {
  const message = error.response?.data?.message || fallback;
  const requestId = error.response?.data?.requestId || error.response?.headers?.["x-request-id"];
  return requestId ? `${message} Request ID: ${requestId}` : message;
}

function formatDate(value) {
  if (!value) return "Not verified yet";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default function FlipkartSettingsPage({ onNavigate, user, onLogout }) {
  const [account, setAccount] = useState(null);
  const [form, setForm] = useState({
    sellerEmail: "",
    sellerPassword: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAccount() {
      try {
        const response = await api.get("/settings/flipkart/account");
        if (!isMounted) return;

        setAccount(response.data.account);
        if (response.data.account?.sellerEmail) {
          setForm((current) => ({
            ...current,
            sellerEmail: response.data.account.sellerEmail
          }));
        }
      } catch (loadError) {
        if (isMounted) {
          setError(apiErrorMessage(loadError, "Unable to load Flipkart account settings."));
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadAccount();
    return () => {
      isMounted = false;
    };
  }, []);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/settings/flipkart/connect", form, {
        timeout: FLIPKART_CONNECT_TIMEOUT_MS
      });
      setAccount(response.data.account);
      setForm((current) => ({ ...current, sellerPassword: "" }));
      setSuccess(response.data.verification?.message || "Flipkart account connected and verified.");
    } catch (connectError) {
      setError(apiErrorMessage(connectError, "Unable to connect Flipkart account."));
    } finally {
      setIsSubmitting(false);
    }
  }

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } }
  };
  const fadeItem = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="absolute inset-0 pointer-events-none bg-mesh-radial opacity-60" />
      <div className="relative">
        <TopNav user={user} activePage="flipkart-settings" onNavigate={onNavigate} onLogout={onLogout} />

        <motion.section
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8"
        >
          <motion.aside variants={container} initial="hidden" animate="show" className="space-y-6">
            <motion.div variants={fadeItem}>
              <button
                onClick={() => onNavigate("latching")}
                className="focus-ring inline-flex items-center gap-2 rounded-lg text-sm font-medium text-slate-300 transition-premium hover:text-brand-200"
              >
                <ArrowLeft size={16} />
                Back to latching workspace
              </button>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-3 py-1 text-xs font-medium text-brand-200">
                <Sparkles size={13} />
                Account settings
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Flipkart Account
              </h1>
              <p className="mt-3 max-w-md leading-7 text-slate-300">
                Connect the Flipkart seller account that should be used for your latching runs.
              </p>
            </motion.div>

            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow">
                  <ShieldCheck size={22} />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-white">Connection Status</h2>
                  <p className="text-sm text-slate-400">One seller account per user</p>
                </div>
              </div>

              {isLoading ? (
                <div className="mt-6 flex items-center gap-3 text-slate-300">
                  <Loader2 className="animate-spin text-brand-200" size={18} />
                  Loading account status
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  <div className="rounded-xl border border-line bg-white/[0.03] p-4">
                    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      <Mail size={13} />
                      Seller email
                    </p>
                    <p className="mt-2 flex items-center gap-2 font-semibold text-white">
                      <User size={15} className="text-slate-500" />
                      {account?.sellerEmail || "Not connected"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-white/[0.03] p-4">
                    <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      <BadgeCheck size={13} />
                      Verification
                    </p>
                    <p className={`mt-2 flex items-center gap-2 font-semibold ${account?.isVerified ? "text-emerald-200" : "text-gold-300"}`}>
                      <span className={`h-2 w-2 rounded-full ${account?.isVerified ? "bg-emerald-300 animate-pulse" : "bg-gold-400"}`} />
                      {account?.isVerified ? "Verified" : "Not verified"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">{formatDate(account?.lastVerifiedAt)}</p>
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex gap-3">
                <EyeOff className="mt-0.5 shrink-0 text-gold-300" size={20} />
                <p className="text-sm leading-6 text-slate-300">
                  Your password is verified and stored securely. It is never sent back to the browser after saving.
                </p>
              </div>
            </motion.div>
          </motion.aside>

          <motion.form
            onSubmit={submit}
            variants={fadeItem}
            initial="hidden"
            animate="show"
            className="card-shine glass relative overflow-hidden rounded-2xl p-6 shadow-soft sm:p-8"
          >
            <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-iris-500/15 blur-3xl" />
            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-ink shadow-glow">
                <LockKeyhole size={24} />
              </span>
              <h2 className="mt-6 font-display text-2xl font-semibold text-white">Connect Flipkart Account</h2>
              <p className="mt-3 leading-7 text-slate-300">
                Enter your Flipkart Seller credentials. We verify the login before securely saving them.
              </p>

              <div className="mt-7 space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Flipkart Seller Email</span>
                  <span className="field-input mt-2 flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
                    <Mail className="text-slate-500" size={18} />
                    <input
                      value={form.sellerEmail}
                      onChange={(event) => updateField("sellerEmail", event.target.value)}
                      className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
                      placeholder="seller@example.com"
                      autoComplete="username"
                      type="email"
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-300">Flipkart Seller Password</span>
                  <span className="field-input mt-2 flex items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 py-3">
                    <LockKeyhole className="text-slate-500" size={18} />
                    <input
                      value={form.sellerPassword}
                      onChange={(event) => updateField("sellerPassword", event.target.value)}
                      className="w-full bg-transparent text-white outline-none placeholder:text-slate-600"
                      placeholder="Password is verified before saving"
                      type="password"
                      autoComplete="current-password"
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
                {success ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-5 flex gap-3 rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-4 text-sm text-emerald-100"
                  >
                    <CheckCircle2 className="shrink-0" size={18} />
                    <span>{success}</span>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <PrimaryButton disabled={isSubmitting} icon={isSubmitting ? Loader2 : CheckCircle2} className="mt-7 w-full">
                {isSubmitting ? "Verifying Flipkart Login" : "Save & Verify"}
              </PrimaryButton>

              {isSubmitting ? (
                <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                  Verifying securely in a real browser session. This can take up to a minute — please don't close this page.
                </p>
              ) : null}
            </div>
          </motion.form>
        </motion.section>
      </div>
    </main>
  );
}
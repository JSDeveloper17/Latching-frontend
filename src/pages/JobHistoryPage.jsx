import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  History,
  Loader2,
  RefreshCw,
  Sparkles,
  XCircle
} from "lucide-react";
import { api, reportUrl } from "../api.js";
import Metric from "../components/Metric.jsx";
import TopNav from "../components/TopNav.jsx";

function apiErrorMessage(error, fallback) {
  const message = error.response?.data?.message || fallback;
  const requestId = error.response?.data?.requestId || error.response?.headers?.["x-request-id"];
  return requestId ? `${message} Request ID: ${requestId}` : message;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function statusTone(status) {
  if (status === "done") return "border-emerald-300/30 bg-emerald-500/10 text-emerald-100";
  if (status === "failed") return "border-rose-300/30 bg-rose-500/10 text-rose-100";
  if (status === "cancelled") return "border-gold-300/30 bg-gold-400/10 text-gold-100";
  return "border-brand-300/30 bg-brand-400/10 text-brand-100";
}

function statusIcon(status) {
  if (status === "done") return CheckCircle2;
  if (status === "failed") return XCircle;
  if (status === "cancelled") return AlertCircle;
  return Loader2;
}

export default function JobHistoryPage({ onNavigate, user, onLogout }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedJob = useMemo(
    () => jobs.find((job) => job.jobId === selectedJobId) || jobs[0] || null,
    [jobs, selectedJobId]
  );

  async function loadJobs() {
    setIsLoading(true);
    setError("");

    try {
      const response = await api.get("/jobs");
      setJobs(response.data.jobs || []);
      setSelectedJobId((current) => current || response.data.jobs?.[0]?.jobId || null);
    } catch (loadError) {
      setError(apiErrorMessage(loadError, "Unable to load job history."));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  const StatusIcon = selectedJob ? statusIcon(selectedJob.status) : History;

  const fadeItem = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="absolute inset-0 pointer-events-none bg-mesh-radial opacity-60" />
      <div className="relative">
        <TopNav user={user} activePage="jobs" onNavigate={onNavigate} onLogout={onLogout} />

        <section className="mx-auto max-w-7xl px-5 pt-8 sm:px-6 lg:px-8">
          <button
            onClick={() => onNavigate("latching")}
            className="focus-ring inline-flex items-center gap-2 rounded-lg text-sm font-medium text-slate-300 transition-premium hover:text-brand-200"
          >
            <ArrowLeft size={16} />
            Back to latching workspace
          </button>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-3 py-1 text-xs font-medium text-brand-200">
                <Sparkles size={13} />
                Activity history
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Job History
              </h1>
              <p className="mt-3 max-w-2xl leading-7 text-slate-300">
                Review your persisted latching runs, outcomes, and generated reports.
              </p>
            </div>
            <button
              onClick={loadJobs}
              disabled={isLoading}
              className="focus-ring group inline-flex items-center justify-center gap-2 rounded-xl border border-brand-300/30 bg-brand-300/[0.04] px-4 py-2.5 text-sm font-semibold text-brand-100 transition-premium hover:border-brand-300/50 hover:bg-brand-300/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} className="transition-transform duration-300 group-hover:rotate-90" />}
              Refresh
            </button>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-6 lg:grid-cols-[0.9fr_1.4fr] lg:px-8">
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="card-shine glass rounded-2xl p-4"
          >
            <div className="flex items-center justify-between px-2 py-2">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200">
                  <History size={18} />
                </span>
                <h2 className="text-lg font-semibold text-white">Runs</h2>
              </div>
              <span className="rounded-full border border-line bg-white/[0.03] px-2.5 py-0.5 text-xs font-semibold text-slate-300 tabular-nums">
                {jobs.length}
              </span>
            </div>

            {error ? (
              <div className="mt-4 flex gap-3 rounded-xl border border-rose-300/30 bg-rose-500/10 p-4 text-sm text-rose-100">
                <AlertCircle className="shrink-0" size={18} />
                <span>{error}</span>
              </div>
            ) : null}

            {isLoading ? (
              <div className="mt-6 flex items-center gap-3 px-2 text-slate-300">
                <Loader2 className="animate-spin text-brand-200" size={18} />
                Loading jobs
              </div>
            ) : null}

            {!isLoading && jobs.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-line bg-white/[0.02] p-6 text-center text-sm leading-6 text-slate-300">
                <History size={26} className="mx-auto text-slate-600" />
                <p className="mt-3">No latching runs have been saved for this account yet.</p>
              </div>
            ) : null}

            <div className="mt-4 max-h-[640px] space-y-2 overflow-y-auto no-scrollbar pr-1">
              {jobs.map((job) => {
                const ItemIcon = statusIcon(job.status);
                const isSelected = selectedJob?.jobId === job.jobId;

                return (
                  <button
                    key={job.jobId}
                    onClick={() => setSelectedJobId(job.jobId)}
                    className={`focus-ring group w-full rounded-xl border p-4 text-left transition-premium ${
                      isSelected
                        ? "border-brand-300/50 bg-brand-300/10 shadow-cardHover"
                        : "border-line bg-white/[0.025] hover:border-brand-300/30 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            job.status === "done"
                              ? "border-emerald-300/30 bg-emerald-500/10 text-emerald-200"
                              : job.status === "failed"
                              ? "border-rose-300/30 bg-rose-500/10 text-rose-200"
                              : job.status === "cancelled"
                              ? "border-gold-300/30 bg-gold-400/10 text-gold-200"
                              : "border-brand-300/30 bg-brand-400/10 text-brand-200"
                          }`}
                        >
                          <ItemIcon className={job.status === "processing" ? "animate-spin" : ""} size={15} />
                        </span>
                        <span className="truncate font-semibold capitalize text-white">{job.status}</span>
                      </div>
                      <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-xs font-medium text-slate-300 tabular-nums">
                        {job.success}/{job.total}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">{formatDate(job.createdAt)}</p>
                  </button>
                );
              })}
            </div>
          </motion.aside>

          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {selectedJob ? (
              <>
                <motion.div key={selectedJob.jobId} variants={fadeItem} initial="hidden" animate="show" className="card-shine glass rounded-2xl p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-4">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${statusTone(selectedJob.status)}`}>
                        <StatusIcon className={selectedJob.status === "processing" ? "animate-spin" : ""} size={24} />
                      </span>
                      <div>
                        <h2 className="font-display text-2xl font-semibold capitalize text-white">{selectedJob.status}</h2>
                        <p className="mt-1 break-all text-sm text-slate-400">Job ID: {selectedJob.jobId}</p>
                      </div>
                    </div>
                    {selectedJob.reportUrl ? (
                      <a
                        href={reportUrl(selectedJob.reportUrl)}
                        className="focus-ring sheen group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-300 to-iris-500 px-5 py-3 text-sm font-semibold text-ink shadow-glow transition-premium hover:shadow-glowLg"
                      >
                        <Download size={18} className="transition-transform group-hover:translate-y-0.5" />
                        Download Report
                      </a>
                    ) : null}
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Metric label="Total FSN" value={selectedJob.total || 0} icon={FileText} />
                    <Metric label="Processed" value={selectedJob.processed || 0} tone="text-brand-100" />
                    <Metric label="Success" value={selectedJob.success || 0} tone="text-emerald-200" icon={CheckCircle2} />
                    <Metric label="Failed" value={selectedJob.failed || 0} tone="text-rose-200" icon={AlertCircle} />
                  </div>
                </motion.div>

                <motion.div variants={fadeItem} initial="hidden" animate="show" className="card-shine glass rounded-2xl p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-300/20 bg-gold-400/10 text-gold-300">
                      <FileText size={20} />
                    </span>
                    <h2 className="text-xl font-semibold text-white">Run Details</h2>
                  </div>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-line bg-white/[0.025] p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Created</p>
                      <p className="mt-2 text-slate-100">{formatDate(selectedJob.createdAt)}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-white/[0.025] p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Completed</p>
                      <p className="mt-2 text-slate-100">{formatDate(selectedJob.completedAt)}</p>
                    </div>
                    <div className="rounded-xl border border-line bg-white/[0.025] p-4 md:col-span-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Report</p>
                      <p className="mt-2 break-all text-slate-100">{selectedJob.reportFilename || "Not generated"}</p>
                    </div>
                  </div>

                  {selectedJob.error ? (
                    <div className="mt-5 flex gap-3 rounded-xl border border-rose-300/30 bg-rose-500/10 p-4 text-sm text-rose-100">
                      <AlertCircle className="shrink-0" size={18} />
                      <span>{selectedJob.error}</span>
                    </div>
                  ) : null}
                </motion.div>
              </>
            ) : (
              <div className="glass rounded-2xl p-6 text-slate-300">Select a latching run to view details.</div>
            )}
          </motion.section>
        </section>
      </div>
    </main>
  );
}
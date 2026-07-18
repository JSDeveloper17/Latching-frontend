import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Download,
  FileCheck2,
  FileSpreadsheet,
  Loader2,
  Play,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  StopCircle,
  Zap
} from "lucide-react";
import { API_BASE_URL, api, reportUrl } from "../api.js";
import Metric from "../components/Metric.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import TopNav from "../components/TopNav.jsx";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const initialJob = {
  status: "idle",
  total: 0,
  processed: 0,
  success: 0,
  failed: 0,
  estimatedSeconds: 0,
  reportUrl: null,
  error: null,
  logs: []
};

function apiErrorMessage(error, fallback) {
  const message = error.response?.data?.message || fallback;
  const requestId = error.response?.data?.requestId || error.response?.headers?.["x-request-id"];
  return requestId ? `${message} Request ID: ${requestId}` : message;
}

function formatTime(seconds) {
  if (!seconds) return "Pending";
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  if (minutes === 0) return `${remainder}s`;
  return `${minutes}m ${remainder}s`;
}

export default function LatchingPage({ onNavigate, registerNavigationBlocker, user, onLogout }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [job, setJob] = useState(initialJob);
  const [jobId, setJobId] = useState(null);
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const fileInputRef = useRef(null);

  const progress = useMemo(() => {
    if (job.status === "done") return 100;
    if (!job.total) return 0;
    return Math.min(98, Math.round((job.processed / job.total) * 100));
  }, [job.processed, job.status, job.total]);

  const remainingSeconds = useMemo(() => {
    if (!job.total || !job.estimatedSeconds) return 0;
    const remainingRatio = Math.max(job.total - job.processed, 0) / job.total;
    return Math.round(job.estimatedSeconds * remainingRatio);
  }, [job.estimatedSeconds, job.processed, job.total]);

  const selectFile = useCallback((candidate) => {
    setError("");
    if (!candidate) return;

    if (!/\.(csv|xlsx)$/i.test(candidate.name)) {
      setError("Please select a CSV or XLSX file.");
      setFile(null);
      return;
    }

    if (candidate.size > MAX_UPLOAD_BYTES) {
      setError("File size must be 10 MB or less.");
      setFile(null);
      return;
    }

    setFile(candidate);
  }, []);

  const onDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  async function uploadFile() {
    if (!file) {
      setError("Choose a CSV or XLSX file before starting the run.");
      return;
    }

    setIsUploading(true);
    setError("");
    setJob(initialJob);
    setJobId(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setJob(response.data);
      setJobId(response.data.jobId);
    } catch (uploadError) {
      setError(apiErrorMessage(uploadError, "Upload failed. Please try again."));
      setJob(initialJob);
    } finally {
      setIsUploading(false);
    }
  }

  useEffect(() => {
    if (!jobId || !["processing", "queued"].includes(job.status)) return undefined;

    const timer = window.setInterval(async () => {
      try {
        const response = await api.get(`/status/${jobId}`);
        setJob(response.data);
      } catch (statusError) {
        setError(apiErrorMessage(statusError, "Unable to fetch job status."));
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [job.status, jobId]);

  const isRunning = isUploading || job.status === "processing";

  const requestInterruption = useCallback(
    (nextAction) => {
      if (isRunning && jobId) {
        setConfirmAction(() => nextAction);
        return;
      }

      nextAction();
    },
    [isRunning, jobId]
  );

  useEffect(() => {
    if (!registerNavigationBlocker) return undefined;

    if (isRunning && jobId) {
      registerNavigationBlocker((nextAction) => {
        setConfirmAction(() => nextAction);
      });
    } else {
      registerNavigationBlocker(null);
    }

    return () => registerNavigationBlocker(null);
  }, [isRunning, jobId, registerNavigationBlocker]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isRunning]);

  async function confirmInterruption() {
    const nextAction = confirmAction;
    setIsCancelling(true);
    setError("");

    try {
      if (jobId && ["processing", "queued"].includes(job.status)) {
        const response = await api.post(`/cancel/${jobId}`);
        setJob(response.data);
      }

      setConfirmAction(null);
      setJob((current) => ({
        ...current,
        status: current.status === "processing" ? "cancelled" : current.status,
        error: current.status === "processing" ? "Automation was stopped by the user." : current.error
      }));
      setJobId(null);

      if (typeof nextAction === "function") {
        nextAction();
      }
    } catch (cancelError) {
      setError(apiErrorMessage(cancelError, "Unable to stop automation. Please check the backend console."));
    } finally {
      setIsCancelling(false);
    }
  }

  const guardedNavigate = useCallback((target) => requestInterruption(() => onNavigate(target)), [onNavigate, requestInterruption]);
  const guardedLogout = useCallback(() => requestInterruption(onLogout), [onLogout, requestInterruption]);

  const checklist = [
    "CSV or XLSX must follow sample format",
    "All required fields mandatory",
    "Max 100 FSN recommended",
    "No empty rows"
  ];

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } }
  };
  const fadeItem = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="absolute inset-0 pointer-events-none bg-mesh-radial opacity-60" />
      <div className="relative">
        <TopNav user={user} activePage="latching" onNavigate={guardedNavigate} onLogout={guardedLogout} />

        <section className="mx-auto flex max-w-7xl flex-col gap-3 px-5 pb-2 pt-8 sm:px-6 lg:px-8">
          <button
            onClick={() => guardedNavigate("landing")}
            className="focus-ring inline-flex w-fit items-center gap-2 rounded-lg text-sm font-medium text-slate-300 transition-premium hover:text-brand-200"
          >
            <ArrowLeft size={16} />
            Back to landing
          </button>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-3 py-1 text-xs font-medium text-brand-200">
                <Sparkles size={13} />
                Latching workspace
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Run a Flipkart latching batch
              </h1>
              <p className="mt-3 max-w-2xl leading-7 text-slate-300">
                Upload a Flipkart-ready CSV or Excel workbook, launch the automation, and monitor the report status from one focused console.
              </p>
            </div>
            <a
              href={`${API_BASE_URL}/sample`}
              className="focus-ring group inline-flex items-center justify-center gap-2 rounded-xl border border-brand-300/30 bg-brand-300/[0.04] px-4 py-2.5 text-sm font-semibold text-brand-100 transition-premium hover:border-brand-300/50 hover:bg-brand-300/[0.08]"
            >
              <Download size={17} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              Download Sample CSV
            </a>
          </div>
        </section>

        <motion.section
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-6 lg:grid-cols-[0.95fr_1.4fr] lg:px-8"
        >
          <div className="space-y-6">
            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-ink shadow-glow">
                  <ShieldCheck size={22} />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-white">File Checklist</h2>
                  <p className="text-sm text-slate-400">Validated before automation starts</p>
                </div>
              </div>
              <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-300">
                {checklist.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 shrink-0 text-brand-200" size={18} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Run Control</h2>
                  <p className="mt-1 text-sm text-slate-400">One batch at a time</p>
                </div>
                <FileCheck2 className="text-brand-200" size={26} />
              </div>
              <PrimaryButton
                onClick={isRunning ? () => requestInterruption(() => {}) : uploadFile}
                icon={isRunning ? Loader2 : Play}
                disabled={isUploading || (!isRunning && !file)}
                className="mt-6 w-full"
              >
                {isUploading ? "Uploading file" : job.status === "processing" ? "Automation Running" : "Start Latching"}
              </PrimaryButton>
              {job.status === "processing" ? (
                <button
                  onClick={() => requestInterruption(() => {})}
                  className="sheen focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100 transition-premium hover:bg-rose-500/15"
                >
                  <StopCircle size={17} />
                  Stop Automation
                </button>
              ) : null}
              {job.status === "failed" ? (
                <button
                  onClick={() => {
                    setJob(initialJob);
                    setJobId(null);
                    setError("");
                  }}
                  className="focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-4 py-3 text-sm font-semibold text-white transition-premium hover:bg-white/[0.06]"
                >
                  <RefreshCw size={17} />
                  Reset Run
                </button>
              ) : null}
            </motion.div>

            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-iris-400/30 bg-iris-500/10 text-iris-400">
                  <Settings size={22} />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-white">Workspace shortcuts</h2>
                  <p className="text-sm text-slate-400">Jump to settings or review past runs</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => guardedNavigate("flipkart-settings")}
                  className="focus-ring group flex items-center justify-between gap-3 rounded-xl border border-line bg-white/[0.025] px-4 py-3 text-left text-sm font-semibold text-white transition-premium hover:border-brand-300/30 hover:bg-brand-300/[0.05]"
                >
                  <span className="flex items-center gap-2">
                    <Settings size={17} className="text-brand-200" />
                    Flipkart Settings
                  </span>
                  <ArrowLeft size={16} className="rotate-180 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-200" />
                </button>
                <button
                  onClick={() => guardedNavigate("jobs")}
                  className="focus-ring group flex items-center justify-between gap-3 rounded-xl border border-line bg-white/[0.025] px-4 py-3 text-left text-sm font-semibold text-white transition-premium hover:border-brand-300/30 hover:bg-brand-300/[0.05]"
                >
                  <span className="flex items-center gap-2">
                    <FileSpreadsheet size={17} className="text-brand-200" />
                    Job History
                  </span>
                  <ArrowLeft size={16} className="rotate-180 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-200" />
                </button>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">Upload File</h2>
                  <p className="mt-1 text-sm text-slate-400">Drag a file here or choose it from your system</p>
                </div>
                <FileSpreadsheet className="text-gold-300" size={28} />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={`group mt-6 flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-premium ${
                  isDragging
                    ? "border-brand-300 bg-brand-300/10 scale-[1.01]"
                    : "border-slate-600/60 bg-white/[0.02] hover:border-brand-300/60 hover:bg-brand-300/[0.05]"
                }`}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-300/20 bg-brand-300/10 text-brand-200 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1">
                  <CloudUpload size={34} />
                </span>
                <span className="mt-4 text-lg font-semibold text-white">
                  {file ? file.name : "Drop CSV or XLSX file here"}
                </span>
                <span className="mt-2 text-sm text-slate-400">
                  {file ? `${(file.size / 1024).toFixed(1)} KB selected` : "CSV and XLSX files up to 10 MB are accepted"}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="hidden"
                onChange={(event) => selectFile(event.target.files?.[0])}
              />

              <AnimatePresence>
                {(error || job.error) ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mt-4 flex gap-3 rounded-xl border border-rose-300/30 bg-rose-500/10 p-4 text-sm text-rose-100"
                  >
                    <AlertCircle className="shrink-0" size={18} />
                    <span>{error || job.error}</span>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>

            <motion.div variants={fadeItem} className="card-shine glass rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Progress</h2>
                  <p className="mt-1 text-sm text-slate-400 capitalize">
                    {job.status === "idle" ? "Waiting for upload" : `Current status: ${job.status}`}
                  </p>
                </div>
                {isRunning ? (
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-300/20 bg-brand-300/10 animate-pulse-ring">
                    <Loader2 className="animate-spin text-brand-200" size={22} />
                  </span>
                ) : null}
              </div>

              <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-800/80 ring-1 ring-inset ring-white/5">
                <motion.div
                  className="relative h-full rounded-full bg-gradient-to-r from-brand-300 via-iris-400 to-gold-300"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent bg-[length:200%_100%] animate-shimmer" />
                </motion.div>
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>{progress}% complete</span>
                <span className="tabular-nums">{job.processed}/{job.total || 0} processed</span>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Metric label="Total FSN" value={job.total || "-"} icon={FileSpreadsheet} />
                <Metric label="Processed" value={job.processed || 0} tone="text-brand-100" icon={Zap} />
                <Metric label="Success" value={job.success || 0} tone="text-emerald-200" icon={CheckCircle2} />
                <Metric label="Failed" value={job.failed || 0} tone="text-rose-200" icon={AlertCircle} />
                <Metric label="ETA" value={formatTime(remainingSeconds)} tone="text-gold-300" />
              </div>
            </motion.div>

            <AnimatePresence>
              {job.status === "done" && job.reportUrl ? (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  className="aurora-border card-shine relative overflow-hidden rounded-2xl bg-panel p-6 shadow-soft"
                >
                  <div className="absolute inset-0 bg-mesh-radial opacity-50" />
                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow">
                        <CheckCircle2 size={24} />
                      </span>
                      <div>
                        <h2 className="text-xl font-semibold text-white">Latching run complete</h2>
                        <p className="mt-1 text-sm text-slate-300">Your report CSV is ready for download.</p>
                      </div>
                    </div>
                    <a
                      href={reportUrl(job.reportUrl)}
                      className="focus-ring sheen group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-300 to-iris-500 px-5 py-3 text-sm font-semibold text-ink shadow-glow transition-premium hover:shadow-glowLg"
                    >
                      <Download size={18} className="transition-transform group-hover:translate-y-0.5" />
                      Download Report
                    </a>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </motion.section>
      </div>

      <AnimatePresence>
        {confirmAction ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-5 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="interrupt-title"
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="glass w-full max-w-lg rounded-2xl p-6 shadow-soft"
            >
              <div className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-rose-500 text-ink shadow-glow">
                  <AlertTriangle size={24} />
                </span>
                <div>
                  <h2 id="interrupt-title" className="text-2xl font-semibold text-white">
                    Stop latching automation?
                  </h2>
                  <p className="mt-3 leading-7 text-slate-300">
                    Confirming will immediately stop the current latching automation. Any FSN already processed will remain as-is, and the current run will be marked as cancelled.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setConfirmAction(null)}
                  disabled={isCancelling}
                  className="focus-ring inline-flex items-center justify-center rounded-xl border border-white/12 px-5 py-3 text-sm font-semibold text-white transition-premium hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmInterruption}
                  disabled={isCancelling}
                  className="focus-ring sheen inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-400 to-rose-500 px-5 py-3 text-sm font-semibold text-ink shadow-glow transition-premium hover:shadow-glowLg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCancelling ? <Loader2 className="animate-spin" size={17} /> : <StopCircle size={17} />}
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
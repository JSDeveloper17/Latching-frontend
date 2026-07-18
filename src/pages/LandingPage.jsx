import { motion } from "framer-motion";
import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileSpreadsheet,
  Layers3,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import PrimaryButton from "../components/PrimaryButton.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import heroImage from "../assets/latching-hero.png";

const features = [
  {
    icon: FileSpreadsheet,
    title: "Bulk latching from CSV",
    body: "Prepare listings in a familiar spreadsheet format and start a complete latching run in a few clicks."
  },
  {
    icon: Zap,
    title: "Faster catalog work",
    body: "Reduce repetitive listing effort and keep your team focused on assortment, pricing, and order growth."
  },
  {
    icon: ShieldCheck,
    title: "Clear run reports",
    body: "See which FSNs completed successfully, which need attention, and what to review after each batch."
  }
];

const steps = [
  "Download the sample CSV",
  "Add FSNs and listing details",
  "Start the latching run",
  "Review the final report"
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }
};

export default function LandingPage({ onNavigate }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-slate-100">
      {/* Hero */}
      <section className="aurora-orbs relative min-h-[94vh] overflow-hidden">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/80 to-ink" />
        <div className="absolute inset-0 grid-overlay opacity-40" />

        <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <button
            onClick={() => onNavigate("landing")}
            className="group flex items-center gap-3 rounded-lg text-left focus-ring"
            aria-label="Go to home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow transition-transform duration-300 group-hover:scale-105">
              <Layers3 size={20} />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-sm font-bold tracking-wide text-white">LatchOps</span>
              <span className="block text-[11px] uppercase tracking-[0.16em] text-slate-400">Flipkart automation</span>
            </span>
          </button>

          <PrimaryButton onClick={() => onNavigate("latching")} icon={ArrowRight} className="px-4 py-2.5">
            Launch Tool
          </PrimaryButton>
        </nav>

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col px-5 pb-24 pt-16 sm:px-8 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-4 py-1.5 text-xs font-medium text-brand-200 sm:text-sm">
              <Sparkles size={15} />
              Built for catalog operators who move fast
            </span>
            <h1 className="mt-7 max-w-4xl font-display text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Automate Flipkart <span className="text-gradient">Product Latching</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
              Turn repetitive Flipkart listing work into a guided upload, run, and review experience built for catalog teams.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton onClick={() => onNavigate("latching")} icon={PlayCircle}>
                Go to Latching Page
              </PrimaryButton>
              <button
                onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                className="focus-ring group inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.02] px-5 py-3 text-sm font-semibold text-white transition-premium hover:border-brand-300/40 hover:bg-brand-300/[0.06]"
              >
                <Clock3 size={18} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                See workflow
              </button>
            </div>

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="mt-14 grid max-w-2xl grid-cols-3 gap-4 border-t border-line pt-6"
            >
              {[
                { value: "10MB", label: "Max upload" },
                { value: "100+", label: "FSN per run" },
                { value: "<2.5s", label: "Status polling" }
              ].map((stat) => (
                <motion.div key={stat.label} variants={item}>
                  <p className="font-display text-2xl font-semibold text-white sm:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="relative px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="Platform highlights"
            title="A calmer way to manage high-volume latching"
            body="Upload your batch, follow progress in real time, and get a clear report your team can act on immediately."
          />
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="mt-12 grid gap-5 md:grid-cols-3"
          >
            {features.map((feature) => (
              <motion.article
                key={feature.title}
                variants={item}
                className="card-shine group glass rounded-2xl p-6 transition-premium hover:-translate-y-1.5 hover:border-brand-300/30 hover:shadow-cardHover"
                whileHover={{ y: -6 }}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200 transition-transform duration-300 group-hover:scale-110">
                  <feature.icon size={24} />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 leading-7 text-slate-300">{feature.body}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative border-y border-line bg-panel/50 px-5 py-20 sm:px-8">
        <div className="absolute inset-0 grid-overlay opacity-25" />
        <div className="relative mx-auto max-w-6xl">
          <SectionTitle
            eyebrow="How it works"
            title="From prepared file to finished report"
            body="A simple flow helps you start quickly, stay informed during the run, and review outcomes without confusion."
          />
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="mt-12 grid gap-4 md:grid-cols-4"
          >
            {steps.map((step, index) => (
              <motion.div
                key={step}
                variants={item}
                className="card-shine group relative overflow-hidden rounded-2xl border border-line bg-white/[0.025] p-5 transition-premium hover:border-gold-400/30 hover:bg-gold-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 font-display font-bold text-ink shadow-glow">
                  {index + 1}
                </div>
                <p className="mt-5 font-medium leading-7 text-slate-100">{step}</p>
                {index < steps.length - 1 ? (
                  <span className="pointer-events-none absolute right-4 top-7 hidden text-slate-600 md:block">
                    <ArrowRight size={18} />
                  </span>
                ) : null}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-5 py-20 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="aurora-border relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-panel p-8 text-center shadow-soft sm:p-14"
        >
          <div className="absolute inset-0 bg-mesh-radial opacity-70" />
          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 to-iris-500 text-ink shadow-glow">
              <CheckCircle2 size={28} />
            </span>
            <h2 className="mt-6 font-display text-3xl font-semibold text-white sm:text-4xl">
              Ready to run your next latching batch?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-300">
              Start with the sample CSV, keep the file clean, and move through latching with fewer manual steps.
            </p>
            <PrimaryButton onClick={() => onNavigate("latching")} icon={ArrowRight} className="mt-8">
              Open Latching Workspace
            </PrimaryButton>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-line px-5 py-8 text-center text-sm text-slate-500 sm:px-8">
        <span className="text-gradient-brand font-display font-semibold">LatchOps</span>
        <span className="mx-2 text-slate-600">&middot;</span>
        Flipkart latching automation for catalog teams
      </footer>
    </main>
  );
}
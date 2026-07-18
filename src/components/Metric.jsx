import { motion } from "framer-motion";
import React from "react";

export default function Metric({ label, value, tone = "text-white", icon: Icon }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      className="card-shine group relative overflow-hidden rounded-xl border border-line bg-white/[0.025] p-4 transition-premium hover:border-brand-300/30 hover:bg-brand-300/[0.04]"
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-brand-300/10 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        {Icon ? <Icon size={15} className="text-slate-500 transition-colors group-hover:text-brand-300" /> : null}
      </div>
      <p className={`mt-2 text-2xl font-semibold tabular-nums tracking-tight transition-colors ${tone}`}>{value}</p>
    </motion.div>
  );
}
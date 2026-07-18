import { motion } from "framer-motion";
import React from "react";

export default function SectionTitle({ eyebrow, title, body }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-3xl text-center"
    >
      {eyebrow ? (
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-200">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
        {title}
      </h2>
      {body ? <p className="mt-4 text-base leading-7 text-slate-300">{body}</p> : null}
    </motion.div>
  );
}
import { motion } from "framer-motion";
import React from "react";

export default function PrimaryButton({ children, icon: Icon, className = "", ...props }) {
  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.012 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={`sheen group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-300 via-brand-400 to-iris-500 px-5 py-3 text-sm font-semibold text-ink shadow-glow transition-premium hover:shadow-glowLg focus-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none ${className}`}
      {...props}
    >
      {Icon ? (
        <Icon
          size={18}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-0.5"
        />
      ) : null}
      {children}
    </motion.button>
  );
}
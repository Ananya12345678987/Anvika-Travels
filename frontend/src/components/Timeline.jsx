import React from "react";
import { motion } from "framer-motion";

export default function Timeline({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="relative pl-8">
      <div className="absolute left-[9px] top-2 bottom-2 w-px bg-line" />
      <div className="space-y-7">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="relative"
          >
            <span className="absolute -left-8 top-1 w-5 h-5 rounded-full bg-teal-500 ring-4 ring-teal-50 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </span>
            <p className="text-xs uppercase tracking-wide text-amber-600 font-medium mb-0.5">
              Day {item.day}
            </p>
            <p className="font-display text-lg text-ink">{item.label}</p>
            {item.text && <p className="text-sm text-muted mt-1 max-w-md">{item.text}</p>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

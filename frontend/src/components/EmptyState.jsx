import React from "react";
import { motion } from "framer-motion";

export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center py-20 px-6"
    >
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-5">
          <Icon size={26} className="text-amber-500" strokeWidth={1.6} />
        </div>
      )}
      <h3 className="font-display text-2xl text-ink mb-2">{title}</h3>
      {text && <p className="text-muted max-w-sm mb-6">{text}</p>}
      {action}
    </motion.div>
  );
}

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ToastStack() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 items-center w-full px-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-2.5 bg-ink text-paper text-sm px-4 py-3 rounded-full shadow-lift max-w-[90vw]"
          >
            {t.type === "success" ? (
              <CheckCircle2 size={16} className="text-amber-400 shrink-0" />
            ) : (
              <Info size={16} className="text-teal-100 shrink-0" />
            )}
            <span className="truncate">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="ml-1 opacity-60 hover:opacity-100 shrink-0"
              aria-label="Dismiss"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

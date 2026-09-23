import React from "react";
import { motion } from "framer-motion";

const variants = {
  primary: "bg-teal-600 text-paper hover:bg-teal-700",
  secondary: "bg-white text-ink border border-line hover:border-ink/30 hover:bg-amber-50/40",
  ghost: "bg-transparent text-ink hover:bg-ink/5",
  amber: "bg-amber-400 text-teal-700 hover:bg-amber-500",
  outlineLight: "bg-white/10 text-paper border border-paper/50 backdrop-blur-sm hover:bg-white/20",
};

const sizes = {
  sm: "text-sm px-3.5 py-1.5",
  md: "text-sm px-5 py-2.5",
  lg: "text-base px-6 py-3.5",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      className="inline-block"
      style={{ display: "inline-block" }}
    >
      <Component
        className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </Component>
    </motion.div>
  );
}

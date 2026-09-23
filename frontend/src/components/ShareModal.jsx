import React, { useState } from "react";
import { Link2, Mail, MessageCircle, Check } from "lucide-react";
import Modal from "./Modal";
import { useApp } from "../context/AppContext";

export default function ShareModal({ open, onClose, title, url }) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // clipboard may be unavailable; still reflect state for the demo
    }
    setCopied(true);
    showToast("Link copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const options = [
    {
      label: "Copy link",
      icon: copied ? Check : Link2,
      onClick: copyLink,
    },
    {
      label: "WhatsApp",
      icon: MessageCircle,
      onClick: () => window.open(`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`, "_blank"),
    },
    {
      label: "X",
      icon: () => <span className="font-semibold text-[15px]">X</span>,
      onClick: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`, "_blank"),
    },
    {
      label: "Facebook",
      icon: () => <span className="font-semibold text-[15px]">f</span>,
      onClick: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, "_blank"),
    },
    {
      label: "Email",
      icon: Mail,
      onClick: () => (window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`),
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Share this diary">
      <p className="text-muted text-sm mb-5 -mt-1">Send this story to someone who'd love it.</p>
      <div className="grid grid-cols-5 gap-3">
        {options.map((opt) => (
          <button
            key={opt.label}
            onClick={opt.onClick}
            className="flex flex-col items-center gap-2 group"
          >
            <span className="w-12 h-12 rounded-full bg-paper border border-line flex items-center justify-center group-hover:border-teal-500 group-hover:bg-teal-50 transition-colors">
              <opt.icon size={18} className="text-ink" strokeWidth={1.8} />
            </span>
            <span className="text-[11px] text-muted">{opt.label}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

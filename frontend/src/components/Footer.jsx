import React from "react";
import { Link } from "react-router-dom";
import { Camera, AtSign, Users, Play } from "lucide-react";
import Logo from "./Logo";

const links = [
  { to: "/explore", label: "Explore" },
  { to: "/destinations", label: "Destinations" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/create", label: "Share Your Story" },
];

const socials = [
  { icon: Camera, label: "Instagram" },
  { icon: AtSign, label: "X" },
  { icon: Users, label: "Facebook" },
  { icon: Play, label: "YouTube" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <Logo />
          <p className="text-muted text-sm mt-4 max-w-xs leading-relaxed">
            Stories from places we've been, moments we'll never forget.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-10 gap-y-3 md:justify-center content-start">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm text-ink/75 hover:text-teal-600 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex md:justify-end items-start gap-3">
          {socials.map((s) => (
            <a
              key={s.label}
              href="#"
              onClick={(e) => e.preventDefault()}
              aria-label={s.label}
              className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink/60 hover:text-teal-600 hover:border-teal-400 transition-colors"
            >
              <s.icon size={16} />
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 text-xs text-muted flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} Travel Diaries. All stories belong to their authors.</span>
          <span>Made for travelers who like to remember.</span>
        </div>
      </div>
    </footer>
  );
}

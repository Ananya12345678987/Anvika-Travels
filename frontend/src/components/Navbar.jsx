import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Bookmark, BookOpen, User, PenLine } from "lucide-react";
import Logo from "./Logo";
import Button from "./Button";
import Avatar from "./Avatar";
import { useApp } from "../context/AppContext";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore" },
  { to: "/destinations", label: "Destinations" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthed, currentUser, logout } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [navigate]);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? "text-teal-600" : "text-ink/75 hover:text-ink"}`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-paper/90 backdrop-blur-md shadow-[0_1px_0_0_rgba(33,31,28,0.06)]" : "bg-paper/0"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between">
        <Logo />

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} end={l.to === "/"}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-5">
          {isAuthed && (
            <>
              <NavLink to="/saved" className={linkClass} aria-label="Saved">
                <Bookmark size={19} strokeWidth={1.8} />
              </NavLink>
              <NavLink to="/my-diaries" className={linkClass} aria-label="My Diaries">
                <BookOpen size={19} strokeWidth={1.8} />
              </NavLink>
              <NavLink to={`/profile/${currentUser.username}`} aria-label="Profile">
                <Avatar user={currentUser} size="sm" link={false} />
              </NavLink>
            </>
          )}

          <Button as={Link} to="/create" variant="amber" size="sm">
            <PenLine size={15} /> Share Your Story
          </Button>

          {isAuthed ? (
            <button onClick={logout} className="text-sm text-muted hover:text-ink transition-colors">
              Log out
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-ink/75 hover:text-ink">
                Login
              </Link>
              <Button as={Link} to="/register" variant="secondary" size="sm">
                Register
              </Button>
            </div>
          )}
        </div>

        <button
          className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-ink/5"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-[90] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="fixed top-0 right-0 h-full w-[82%] max-w-xs bg-paper z-[100] shadow-lift flex flex-col lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between p-5 border-b border-line">
                <Logo />
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-ink/5">
                  <X size={20} />
                </button>
              </div>
              <div className="flex flex-col p-5 gap-1 overflow-y-auto">
                {navLinks.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === "/"}
                    className={({ isActive }) =>
                      `py-3 px-2 rounded-lg text-base font-medium ${isActive ? "text-teal-600 bg-teal-50" : "text-ink"}`
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
                <div className="h-px bg-line my-2" />
                {isAuthed && (
                  <>
                    <NavLink to="/saved" className="py-3 px-2 rounded-lg text-base font-medium text-ink flex items-center gap-2">
                      <Bookmark size={18} /> Saved
                    </NavLink>
                    <NavLink to="/my-diaries" className="py-3 px-2 rounded-lg text-base font-medium text-ink flex items-center gap-2">
                      <BookOpen size={18} /> My Diaries
                    </NavLink>
                    <NavLink to={`/profile/${currentUser.username}`} className="py-3 px-2 rounded-lg text-base font-medium text-ink flex items-center gap-2">
                      <User size={18} /> Profile
                    </NavLink>
                  </>
                )}
                <div className="h-px bg-line my-2" />
                <Button as={Link} to="/create" variant="amber" className="w-full mt-1">
                  <PenLine size={15} /> Share Your Story
                </Button>
                {isAuthed ? (
                  <button onClick={logout} className="py-3 text-left text-muted">
                    Log out
                  </button>
                ) : (
                  <div className="flex gap-3 mt-3">
                    <Button as={Link} to="/login" variant="secondary" className="flex-1">
                      Login
                    </Button>
                    <Button as={Link} to="/register" variant="primary" className="flex-1">
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

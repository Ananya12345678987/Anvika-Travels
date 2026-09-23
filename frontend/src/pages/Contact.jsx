import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Camera, AtSign, Users, CheckCircle2 } from "lucide-react";
import Button from "../components/Button";

const inputClass =
  "w-full bg-paper border border-line rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-shadow";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.message.trim()) {
      setError("Fill in your name, a valid email, and a message before sending.");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 grid md:grid-cols-[1fr,1.1fr] gap-14">
      <div>
        <h1 className="font-display text-4xl sm:text-5xl text-ink">Say hello</h1>
        <p className="text-muted mt-4 text-lg leading-relaxed">
          Questions, feedback, or a story idea you want to talk through — we'd love to hear from you.
        </p>

        <div className="mt-10 space-y-4">
          <a href="mailto:hello@traveldiaries.example" className="flex items-center gap-3 text-ink/80 hover:text-teal-600 transition-colors">
            <span className="w-10 h-10 rounded-full bg-paper border border-line flex items-center justify-center">
              <Mail size={16} />
            </span>
            hello@traveldiaries.example
          </a>
        </div>

        <div className="flex items-center gap-3 mt-8">
          {[Camera, AtSign, Users].map((Icon, i) => (
            <a
              key={i}
              href="#"
              onClick={(e) => e.preventDefault()}
              className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-ink/60 hover:text-teal-600 hover:border-teal-400 transition-colors"
            >
              <Icon size={16} />
            </a>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line p-7 sm:p-9">
        {sent ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-10">
            <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={28} className="text-teal-600" />
            </div>
            <h3 className="font-display text-2xl text-ink mb-2">Message sent</h3>
            <p className="text-muted">Thanks for reaching out — we'll get back to you soon.</p>
          </motion.div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-ink/80 block mb-1.5">Name</label>
                <input className={inputClass} value={form.name} onChange={set("name")} placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium text-ink/80 block mb-1.5">Email</label>
                <input type="email" className={inputClass} value={form.email} onChange={set("email")} placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-ink/80 block mb-1.5">Subject</label>
              <input className={inputClass} value={form.subject} onChange={set("subject")} placeholder="What's this about?" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink/80 block mb-1.5">Message</label>
              <textarea className={`${inputClass} min-h-[140px]`} value={form.message} onChange={set("message")} placeholder="Tell us more..." />
            </div>
            {error && <p className="text-sm text-clay-500">{error}</p>}
            <Button type="submit" variant="primary" className="w-full">
              Send Message
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ImagePlus } from "lucide-react";
import Button from "../components/Button";
import Logo from "../components/Logo";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";

const inputClass =
  "w-full bg-paper border border-line rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-shadow";

export default function Register() {
  const navigate = useNavigate();
  const { register, updateProfile, showToast } = useApp();
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const [avatar, setAvatar] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", location: "" });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Tell us your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email.";
    if (form.password.length < 6) errs.password = "Use at least 6 characters.";
    if (form.confirm !== form.password) errs.confirm = "Passwords don't match.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      let avatarUrl = "";
      // Uploading needs a login token, which doesn't exist yet. So we create the
      // account first, then upload the photo and save it on the profile.
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        location: form.location.trim(),
      });
      if (avatarFile) {
        try {
          const body = new FormData();
          body.append("image", avatarFile);
          avatarUrl = (await api.post("/upload/single", body)).url;
          await updateProfile({ avatar: avatarUrl });
        } catch {
          showToast("Account created, but the photo couldn't be uploaded.", "info");
        }
      }
      showToast("Account created. Welcome to Travel Diaries!");
      navigate("/", { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <Logo className="mb-10" />
        <h1 className="font-display text-3xl text-ink mb-2">Start your journey</h1>
        <p className="text-muted mb-8">Create an account to save, follow, and write your own stories.</p>

        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-16 h-16 rounded-full bg-paper border border-dashed border-line flex items-center justify-center overflow-hidden shrink-0"
            >
              {avatar ? <img src={avatar} alt="" className="w-full h-full object-cover" /> : <ImagePlus size={18} className="text-muted" />}
            </button>
            <div className="text-sm text-muted">Add a profile photo <span className="text-xs">(optional)</span></div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setAvatarFile(file);
                const reader = new FileReader();
                reader.onload = () => setAvatar(reader.result);
                reader.readAsDataURL(file);
              }}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-ink/80 block mb-1.5">Name</label>
            <input className={inputClass} value={form.name} onChange={set("name")} placeholder="Ananya Rao" />
            {errors.name && <p className="text-xs text-clay-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-ink/80 block mb-1.5">Email</label>
            <input type="email" className={inputClass} value={form.email} onChange={set("email")} placeholder="you@example.com" />
            {errors.email && <p className="text-xs text-clay-500 mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-ink/80 block mb-1.5">Location <span className="text-xs text-muted">(optional)</span></label>
            <input className={inputClass} value={form.location} onChange={set("location")} placeholder="Chennai, India" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink/80 block mb-1.5">Password</label>
              <input type="password" className={inputClass} value={form.password} onChange={set("password")} placeholder="••••••••" />
              {errors.password && <p className="text-xs text-clay-500 mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-ink/80 block mb-1.5">Confirm</label>
              <input type="password" className={inputClass} value={form.confirm} onChange={set("confirm")} placeholder="••••••••" />
              {errors.confirm && <p className="text-xs text-clay-500 mt-1">{errors.confirm}</p>}
            </div>
          </div>
          {errors.form && <p className="text-sm text-clay-500">{errors.form}</p>}
          <Button type="submit" variant="primary" className="w-full mt-2" disabled={busy}>
            {busy ? "Creating your account..." : "Start Your Journey"}
          </Button>
        </form>

        <p className="text-sm text-muted mt-8 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-teal-600 font-medium hover:text-teal-700">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

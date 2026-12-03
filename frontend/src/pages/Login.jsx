import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Logo from "../components/Logo";
import { useApp } from "../context/AppContext";

const inputClass =
  "w-full bg-paper border border-line rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 transition-shadow";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, showToast } = useApp();
  const [busy, setBusy] = useState(false);
  const redirectTo = location.state?.from || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Enter both your email and password to continue.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      showToast("Welcome back!");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] grid lg:grid-cols-2">
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&auto=format&fit=crop"
          alt="A winding mountain road at sunrise"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-paper">
          <p className="font-display text-3xl leading-snug max-w-sm">
            "Every road leads somewhere worth writing about."
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Logo className="mb-10" />
          <h1 className="font-display text-3xl text-ink mb-2">Welcome back</h1>
          <p className="text-muted mb-8">Log in to keep writing your travel story.</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-ink/80 block mb-1.5">Email</label>
              <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-ink/80">Password</label>
                <button type="button" onClick={() => showToast("Password reset isn't available yet.", "info")} className="text-xs text-teal-600 hover:text-teal-700">
                  Forgot password?
                </button>
              </div>
              <input type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {error && <p className="text-sm text-clay-500">{error}</p>}
            <Button type="submit" variant="primary" className="w-full mt-2" disabled={busy}>
              {busy ? "Logging in..." : "Login"}
            </Button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-line flex-1" />
            <span className="text-xs text-muted">or</span>
            <div className="h-px bg-line flex-1" />
          </div>

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => showToast("Google sign-in isn't set up yet. Please use email.", "info")}
          >
            Continue with Google
          </Button>

          <p className="text-sm text-muted mt-8 text-center">
            Don't have an account?{" "}
            <Link to="/register" className="text-teal-600 font-medium hover:text-teal-700">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

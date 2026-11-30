import React, { useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { IS_SUPABASE } from "../../lib/supabase.js";
import { DEMO_PASSCODE } from "../../hooks/useAuth.js";
import { href } from "../../lib/router.js";
import PasswordField from "./PasswordField.jsx";

export default function AdminLogin({ auth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await auth.signIn(email.trim(), password);
    if (r.error) setError(r.error);
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 text-bone">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-3xl border border-white/10 bg-coal p-8">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-sun text-ink">
          <Lock size={22} />
        </span>
        <h1 className="mt-6 font-display text-3xl font-extrabold">Staff login</h1>
        <p className="mt-2 text-sm text-bone/60">Nata Sweswi admin — manage products, prices and enquiries.</p>

        {!IS_SUPABASE && !(() => { try { return localStorage.getItem("natasweswi.demo.passcode"); } catch { return null; } })() && (
          <p className="mt-5 rounded-xl border border-sun/30 bg-sun/10 p-3 text-xs leading-relaxed text-sun">
            Demo mode: no database is connected, so changes are saved in this browser only. Passcode:{" "}
            <strong className="font-bold">{DEMO_PASSCODE}</strong>
          </p>
        )}

        <div className="mt-6 space-y-4">
          {IS_SUPABASE && (
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="field"
            />
          )}
          <PasswordField
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={IS_SUPABASE ? "Password" : "Passcode"}
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm font-semibold text-ruby">
            {error}
          </p>
        )}

        <button disabled={busy} className="btn-sun mt-6 w-full disabled:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : "Sign in"}
        </button>
        {IS_SUPABASE && (
          <p className="mt-4 text-center text-xs text-bone/45">Forgot your password? Ask the site owner to reset it.</p>
        )}
        <a href={href()} className="mt-5 block text-center text-xs font-semibold text-bone/50 hover:text-sun">
          ← Back to the website
        </a>
      </form>
    </main>
  );
}

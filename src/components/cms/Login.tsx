"use client";
import { useState } from "react";
export function Login({ review = false }: { review?: boolean }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [visible, toggle] = useState(false);
  return (
    <main className="cms-login">
      <section className="login-form">
        <span className="login-brand">G–BEVS</span>
        <h1>{review ? "GTI approval centre" : "GGT website editor"}</h1>
        <p>
          {review
            ? "Gulbahar Tobacco International"
            : "Gulbahar General Trading"}
        </p>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            const data = new FormData(event.currentTarget);
            try {
              const r = await fetch("/api/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  area: review ? "review" : "editor",
                  password: data.get("password"),
                }),
              });
              if (!r.ok) {
                setError((await r.json()).error);
                setBusy(false);
                return;
              }
              location.reload();
            } catch {
              setError("Could not sign in. Please try again.");
              setBusy(false);
            }
          }}
        >
          <label htmlFor="team-password">Password</label>
          <div className="login-password">
            <input
              id="team-password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={256}
            />
            <button
              type="button"
              aria-pressed={visible}
              onClick={() => toggle(!visible)}
            >
              {visible ? "Hide" : "Show"}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="cms-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <span aria-hidden="true">→</span>
          </button>
        </form>
        <a href="/">← Back to website</a>
      </section>
    </main>
  );
}

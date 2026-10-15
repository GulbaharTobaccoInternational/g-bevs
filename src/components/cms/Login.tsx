"use client";
import { useState } from "react";
export function Login({ needsSetup }: { needsSetup: boolean }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <main className="cms-login">
      <div className="login-brand">
        <span>G—BEVS</span>
        <p>Content studio</p>
        <h1>
          A world of refreshment.
          <br />
          In your hands.
        </h1>
        <div className="login-orbit" aria-hidden="true">
          G
        </div>
      </div>
      <section className="login-form">
        <span className="cms-eyebrow">EDITORIAL WORKSPACE</span>
        <h2>{needsSetup ? "Set up your administrator" : "Welcome back"}</h2>
        <p>
          {needsSetup
            ? "Create the first account from the project terminal."
            : "Sign in to manage your brands, stories, and languages."}
        </p>
        {needsSetup ? (
          <div className="setup-instructions">
            <code>npm run cms:admin</code>
            <p>
              Run this with the development server stopped when using the local
              embedded database. Then restart the server and refresh this page.
            </p>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              const data = new FormData(e.currentTarget);
              try {
                const r = await fetch("/api/auth", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: data.get("email"),
                    password: data.get("password"),
                  }),
                });
                const x = await r.json();
                if (!r.ok) throw new Error(x.error);
                window.location.assign("/admin");
              } catch (err) {
                setError((err as Error).message);
                setBusy(false);
              }
            }}
          >
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && (
              <p role="alert" className="cms-error">
                {error}
              </p>
            )}
            <button className="cms-primary" disabled={busy}>
              {busy ? "Signing in…" : "Sign in →"}
            </button>
          </form>
        )}
        <a href="/">← Back to website</a>
      </section>
    </main>
  );
}

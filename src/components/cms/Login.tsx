"use client";
import { useState, useEffect } from "react";
export function Login({ review = false }: { review?: boolean }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [token, setToken] = useState(""),
    [activated, setActivated] = useState(false);
  useEffect(() => {
    const secret = new URLSearchParams(location.hash.slice(1)).get("activate");
    if (secret) {
      setToken(secret);
      history.replaceState(null, "", location.pathname);
    }
  }, []);
  return (
    <main className="cms-login">
      <div className="login-brand">
        <span>G—BEVS</span>
        <p>Content studio</p>
        <h1>{review ? "Review & approve." : "Website editor."}</h1>
        <div className="login-orbit" aria-hidden="true">
          G
        </div>
      </div>
      <section className="login-form">
        <span className="cms-eyebrow">
          {review ? "GULBAHAR TOBACCO INTERNATIONAL" : "G-BEVS"}
        </span>
        <h2>{token ? "Activate your account" : "Welcome back"}</h2>
        <p>
          {token
            ? "Set a private passphrase of at least 14 characters."
            : activated
              ? "Account activated. Sign in with your email and new password."
              : "Sign in with your individual account."}
        </p>
        <form
          key={token}
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const data = new FormData(e.currentTarget);
            try {
              const r = await fetch("/api/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(
                  token
                    ? { token, password: data.get("password") }
                    : Object.fromEntries(data),
                ),
              });
              const result = await r.json();
              if (!r.ok) throw new Error(result.error);
              if (token) {
                setToken("");
                setActivated(true);
                return;
              }
              location.replace(
                review && !result.superAdmin
                  ? "/admin"
                  : location.pathname + location.search,
              );
            } catch (err) {
              setError((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {!token && (
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
          )}
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={token ? "new-password" : "current-password"}
              minLength={token ? 14 : 1}
              maxLength={256}
              required
            />
          </label>
          {!token && (
            <label>
              Authenticator code · GTI only
              <input
                name="code"
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                required={review}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="cms-error">
              {error}
            </p>
          )}
          <button className="cms-primary" disabled={busy}>
            {busy ? "Please wait…" : token ? "Activate account" : "Sign in →"}
          </button>
        </form>
        <a href="/">← Back to website</a>
      </section>
    </main>
  );
}

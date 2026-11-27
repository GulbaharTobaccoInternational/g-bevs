"use client";
import { useState, type FormEvent } from "react";

export function AccessForm({ next }: { next: string }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/site-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, next }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error);
        setPin("");
        return;
      }
      window.location.assign(result.next);
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <label htmlFor="preview-pin">Access code</label>
      <input
        id="preview-pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={12}
        value={pin}
        onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
        aria-describedby={error ? "preview-access-error" : undefined}
        required
        autoFocus
      />
      <button type="submit" disabled={busy || !pin}>
        {busy ? "Opening preview…" : "Continue"}
      </button>
      <p id="preview-access-error" role="alert">
        {error}
      </p>
    </form>
  );
}

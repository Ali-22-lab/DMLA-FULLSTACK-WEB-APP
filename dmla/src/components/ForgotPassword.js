import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AlertCircleIcon, Moon, Sun } from "lucide-react";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    setDarkMode(localStorage.getItem("darkMode") === "true");
  }, []);

  const pageBg = darkMode
    ? "bg-slate-950 text-slate-100"
    : "bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900";

  const cardClass = darkMode
    ? "bg-slate-900 border-slate-700 shadow-soft"
    : "bg-white border-slate-200 shadow-soft";

  const inputClass = (fullWidth = true) =>
    `${fullWidth ? "w-full" : "flex-1"} px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${
      darkMode
        ? "bg-slate-800 border-slate-600 text-white placeholder-slate-400"
        : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
    }`;

  const requestCode = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError("Enter your email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), purpose: "forgot" }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setStep(2);
        setInfo(data.message || "Check your email for the code.");
      } else {
        setError(data.error || "Could not send code.");
      }
    } catch {
      setError("Server unreachable.");
    } finally {
      setLoading(false);
    }
  };

  const completeReset = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!otp.trim()) {
      setError("Enter the verification code.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          new_password: newPassword,
          new_password_confirm: confirmPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setInfo(data.message || "Done.");
        setStep(1);
        setEmail("");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Server unreachable.");
    } finally {
      setLoading(false);
    }
  };

  const backToEmail = () => {
    setStep(1);
    setError(null);
    setInfo(null);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className={`relative min-h-screen flex flex-col items-center justify-center p-6 font-sans antialiased ${pageBg}`}>
      <button
        type="button"
        onClick={() => {
          const d = !darkMode;
          setDarkMode(d);
          localStorage.setItem("darkMode", d.toString());
        }}
        className={`absolute top-4 right-4 rounded-lg p-2.5 border transition ${
          darkMode
            ? "border-slate-600 bg-slate-800 text-amber-300 hover:bg-slate-700"
            : "border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
        }`}
        aria-label="Toggle theme"
      >
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="w-full max-w-[420px] mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Reset password</h1>
          <p className={`mt-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            {step === 1 ? "Step 1 of 2 — enter your email" : "Step 2 of 2 — code and new password"}
          </p>
        </header>

        {error && (
          <div
            className={`mb-6 rounded-lg border p-4 flex gap-3 text-sm ${
              darkMode
                ? "bg-red-950/40 border-red-800 text-red-200"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <AlertCircleIcon className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {info && !error && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm ${
              darkMode
                ? "bg-emerald-950/40 border-emerald-800 text-emerald-200"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            {info}
          </div>
        )}

        <div className={`rounded-xl border p-8 ${cardClass}`}>
          {step === 1 ? (
            <form onSubmit={requestCode} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass()}
                  placeholder="you@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-brand hover:bg-brand-dark disabled:opacity-50"
              >
                {loading ? "Sending…" : "Continue — send verification code"}
              </button>
              <p className={`text-xs leading-relaxed ${darkMode ? "text-slate-500" : "text-slate-600"}`}>
                If this email is registered, we send a one-time code. No temporary password by email.
              </p>
            </form>
          ) : (
            <form onSubmit={completeReset} className="space-y-4">
              <div
                className={`rounded-lg border p-4 text-sm ${
                  darkMode ? "border-slate-600 bg-slate-800/50" : "border-slate-200 bg-slate-50"
                }`}
              >
                <p className="mb-1 font-medium">Reset for</p>
                <p className={darkMode ? "text-slate-300" : "text-slate-700"}>{email}</p>
                <button
                  type="button"
                  onClick={backToEmail}
                  className="mt-3 text-sm font-medium text-brand hover:text-brand-dark hover:underline"
                >
                  ← Use a different email
                </button>
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-medium mb-1">
                  Code from email
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className={inputClass()}
                  placeholder="6-digit code"
                />
              </div>
              <div>
                <label htmlFor="newpw" className="block text-sm font-medium mb-1">
                  New password
                </label>
                <input
                  id="newpw"
                  name="newpw"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass()}
                  placeholder="At least 6 characters"
                />
              </div>
              <div>
                <label htmlFor="confirm" className="block text-sm font-medium mb-1">
                  Confirm new password
                </label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass()}
                  placeholder="Repeat password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-brand hover:bg-brand-dark disabled:opacity-50"
              >
                {loading ? "Updating…" : "Update password"}
              </button>
            </form>
          )}
        </div>

        <p className={`mt-8 text-center text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          <Link to="/" className="font-semibold text-brand hover:text-brand-dark hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;

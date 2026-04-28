import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  UserIcon,
  ArrowRightIcon,
  AlertCircleIcon,
  Moon,
  Sun,
} from "lucide-react";

const SignIn = () => {
  const [user, setUser] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formValid, setFormValid] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userPreferences = localStorage.getItem("userPreference");
    if (userPreferences) {
      const { username } = JSON.parse(userPreferences);
      setUser((prev) => ({ ...prev, username }));
      setRememberMe(true);
    }
    const dark = localStorage.getItem("darkMode") === "true";
    setDarkMode(dark);
  }, []);

  useEffect(() => {
    setFormValid(user.username.trim() !== "" && user.password.length >= 6);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("userPreference", JSON.stringify({ username: user.username }));
      
        // ✅ Store full user profile for Dashboard use
        if (data.user) {
          localStorage.setItem("userProfileData", JSON.stringify(data.user));
          localStorage.setItem("userProfileImage", localStorage.getItem("userProfileImage") || "https://via.placeholder.com/150");
        }

        setTimeout(() => {
          navigate("/dashboard");
        }, 300);
      } else {
        setError(data.error || "Authentication failed. Please verify your credentials.");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Server connection failed. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", newMode.toString());
  };

  const pageBg = darkMode
    ? "bg-slate-950 text-slate-100"
    : "bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900";

  const cardClass = darkMode
    ? "bg-slate-900 border-slate-700 text-slate-100 shadow-soft"
    : "bg-white border-slate-200 text-slate-900 shadow-soft";

  const inputClass = darkMode
    ? "bg-slate-800 text-white border-slate-600 placeholder-slate-400"
    : "bg-white text-slate-900 border-slate-300 placeholder-slate-400";

  return (
    <div
      className={`relative min-h-screen flex flex-col items-center justify-center p-6 font-sans antialiased ${pageBg}`}
    >
      <button
        type="button"
        onClick={toggleDarkMode}
        className={`absolute top-4 right-4 rounded-lg p-2.5 border transition ${
          darkMode
            ? "border-slate-600 bg-slate-800 text-amber-300 hover:bg-slate-700"
            : "border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
        }`}
        title="Toggle theme"
      >
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="w-full max-w-[420px] mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-brand text-brand-foreground text-xl font-bold shadow-soft mb-4">
            DM
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            DMLA Platform
          </h1>
          <p className={`mt-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            Sign in to your account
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

        <div className={`rounded-xl border p-8 ${cardClass}`}>
          <p
            className={`text-center text-xs font-medium uppercase tracking-wider mb-6 ${
              darkMode ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Secure sign in
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={user.username}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${inputClass}`}
                    placeholder="Enter your username"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-sm font-medium">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-brand hover:text-brand-dark hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockIcon className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={user.password}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-10 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand ${inputClass}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <label htmlFor="remember-me" className="text-sm text-slate-600 dark:text-slate-400">
                Remember me for 30 days
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !formValid}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-brand transition ${
                formValid && !loading ? "hover:bg-brand-dark" : "opacity-50 cursor-not-allowed"
              }`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRightIcon className="h-5 w-5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className={`mt-8 text-center text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Don’t have an account?{" "}
          <Link to="/signup" className="font-semibold text-brand hover:text-brand-dark hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;

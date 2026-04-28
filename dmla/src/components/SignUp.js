import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircleIcon, Moon, Sun } from "lucide-react";

const SignUp = () => {
  const [step, setStep] = useState(1);
  const [user, setUser] = useState({
    username: "",
    email: "",
    otp: "",
    password: "",
    full_name: "",
    phone: "",
    dob: "",
    address: "",
    license_number: "",
    license_type: "",
    license_expiry: "",
  });
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const dark = localStorage.getItem("darkMode") === "true";
    setDarkMode(dark);
  }, []);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", newMode.toString());
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    return m < 0 || (m === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age;
  };

  const validateStep1Client = () => {
    if (!user.username?.trim() || !user.email?.trim() || !user.password) {
      return "Fill in username, email, and password.";
    }
    if (!user.dob) {
      return "Enter your date of birth.";
    }
    if (calculateAge(user.dob) < 16) {
      return "You must be at least 16 years old.";
    }
    return null;
  };

  const goToVerificationStep = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const clientErr = validateStep1Client();
    if (clientErr) {
      setError(clientErr);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, purpose: "signup" }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser((u) => ({ ...u, otp: "" }));
        setStep(2);
        setInfo(data.message || "Check your email for the code.");
      } else {
        setError(data.error || "Could not continue.");
      }
    } catch {
      setError("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSignup = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const age = calculateAge(user.dob);
    if (age < 16) {
      setError("You must be at least 16 years old to register.");
      return;
    }

    if (!user.otp?.trim()) {
      setError("Enter the verification code from your email.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Signup successful!");
        navigate("/");
      } else {
        setError(data.error || "Signup failed");
      }
    } catch {
      setError("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const backToDetails = () => {
    setStep(1);
    setError(null);
    setInfo(null);
    setUser((u) => ({ ...u, otp: "" }));
  };

  const fields = [
    { label: "Full Name", name: "full_name", type: "text" },
    { label: "Username", name: "username", type: "text" },
    { label: "Email", name: "email", type: "email" },
    { label: "Phone Number", name: "phone", type: "text" },
    { label: "Date of Birth", name: "dob", type: "date" },
    { label: "Address", name: "address", type: "text" },
    { label: "Password", name: "password", type: "password" },
    { label: "License Number (Optional)", name: "license_number", type: "text" },
    { label: "License Type (Optional)", name: "license_type", type: "text" },
    { label: "License Expiry Date (Optional)", name: "license_expiry", type: "date" },
  ];

  const pageBg = darkMode
    ? "bg-slate-950 text-slate-100"
    : "bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900";

  const cardClass = darkMode
    ? "bg-slate-900 border-slate-700 shadow-soft"
    : "bg-white border-slate-200 shadow-soft";

  const inputClass =
    "block w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand " +
    (darkMode
      ? "bg-slate-800 text-white border-slate-600 placeholder-slate-400"
      : "bg-white text-slate-900 border-slate-300 placeholder-slate-400");

  return (
    <div className={`relative min-h-screen flex flex-col items-center justify-center p-6 font-sans antialiased ${pageBg}`}>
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
          <h1 className="text-2xl font-semibold tracking-tight">DMLA Platform</h1>
          <p className={`mt-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            {step === 1 ? "Create your account — step 1 of 2" : "Verify email — step 2 of 2"}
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

        {info && step === 2 && (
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
            <form onSubmit={goToVerificationStep} className="space-y-5">
              {fields.map((field) => (
                <div key={field.name}>
                  <label htmlFor={field.name} className="block text-sm font-medium mb-1">
                    {field.label}
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={user[field.name]}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder={field.label}
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-brand hover:bg-brand-dark transition disabled:opacity-50"
              >
                {loading ? "Checking…" : "Continue — send verification code"}
              </button>
              <p className={`text-xs leading-relaxed ${darkMode ? "text-slate-500" : "text-slate-600"}`}>
                We validate your details and that your username and email are not already registered, then email you a
                one-time code.
              </p>
            </form>
          ) : (
            <form onSubmit={handleCompleteSignup} className="space-y-5">
              <div
                className={`rounded-lg border p-4 text-sm ${
                  darkMode ? "border-slate-600 bg-slate-800/50" : "border-slate-200 bg-slate-50"
                }`}
              >
                <p className="font-medium mb-1">Signing up as</p>
                <p className={darkMode ? "text-slate-300" : "text-slate-700"}>
                  <span className="font-mono text-xs">{user.username}</span>
                  <span className="mx-2">·</span>
                  {user.email}
                </p>
                <button
                  type="button"
                  onClick={backToDetails}
                  className="mt-3 text-sm font-medium text-brand hover:text-brand-dark hover:underline"
                >
                  ← Change details
                </button>
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-medium mb-1">
                  Verification code
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={user.otp}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="6-digit code from email"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-brand hover:bg-brand-dark transition disabled:opacity-50"
              >
                {loading ? "Creating account…" : "Complete sign up"}
              </button>
            </form>
          )}
        </div>

        <p className={`mt-8 text-center text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Already have an account?{" "}
          <Link to="/" className="font-semibold text-brand hover:text-brand-dark hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;

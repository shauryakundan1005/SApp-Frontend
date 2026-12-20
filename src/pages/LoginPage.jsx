import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Play } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/format";
import LoadingSpinner from "../components/ui/LoadingSpinner";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Please enter your email or username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = trimmed.includes("@")
        ? { email: trimmed, password }
        : { username: trimmed, password };
      await login(payload);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Invalid credentials. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0A10] px-4 py-12">
      {/* Ambient violet radial glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#7C3AED]/20 blur-[130px]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-md rounded-3xl border border-[#A78BFA]/20 bg-[#171521]/95 p-8 shadow-2xl"
      >
        <Link to="/" className="mb-8 flex items-center justify-center">
          <span className="font-brand text-3xl font-bold tracking-wider text-[#F5F3FA]">
            S<span className="text-[#A78BFA]">App</span>
          </span>
        </Link>

        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-[#A6A0B5]">
            Continue watching, creating, and sharing
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Email or Username
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6A0B5]" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or username"
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-4 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 transition focus:border-[#9B5CFF] focus:outline-none focus:ring-2 focus:ring-[#9B5CFF]/20"
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6A0B5]" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-11 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 transition focus:border-[#9B5CFF] focus:outline-none focus:ring-2 focus:ring-[#9B5CFF]/20"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#A6A0B5] hover:text-[#F5F3FA]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-violet-gradient mt-2 flex w-full items-center justify-center rounded-xl py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <LoadingSpinner size="sm" /> : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A6A0B5]">
          New to SApp?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#C084FC] transition hover:text-[#9B5CFF]"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

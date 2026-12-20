import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AtSign,
  Camera,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Mail,
  Play,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/format";
import LoadingSpinner from "../components/ui/LoadingSpinner";

export default function RegisterPage() {
  const { register, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (type === "avatar") {
      setAvatarFile(file);
      setAvatarPreview(url);
    } else {
      setCoverFile(file);
      setCoverPreview(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
      setError(
        "Username must be 3-30 characters (letters, numbers, underscores only)."
      );
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", form.fullName.trim());
    formData.append("username", form.username.trim().toLowerCase());
    formData.append("email", form.email.trim().toLowerCase());
    formData.append("password", form.password);
    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }
    if (coverFile) {
      formData.append("coverImage", coverFile);
    }

    setSubmitting(true);
    try {
      await register(formData);
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      toast.success("Account created! Welcome to SApp.");
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed. Please check your details."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0A10] px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#7C3AED]/20 blur-[130px]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-lg rounded-3xl border border-[#A78BFA]/20 bg-[#171521]/95 p-8 shadow-2xl"
      >
        <Link to="/" className="mb-6 flex items-center justify-center">
          <span className="font-brand text-3xl font-bold tracking-wider text-[#F5F3FA]">
            S<span className="text-[#A78BFA]">App</span>
          </span>
        </Link>

        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
            Create your channel
          </h1>
          <p className="mt-1 text-sm text-[#A6A0B5]">
            Join creators and viewers in Graphite Violet
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover + Avatar Picker */}
          <div className="relative mb-10 overflow-visible rounded-2xl border border-[#A78BFA]/15 bg-[#111019]">
            <label className="group relative flex h-28 cursor-pointer items-center justify-center overflow-hidden rounded-2xl">
              {coverPreview ? (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex items-center gap-2 text-xs text-[#A6A0B5] transition group-hover:text-[#C084FC]">
                  <ImageIcon className="h-4 w-4" />
                  <span>Add cover banner (optional)</span>
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileChange(e, "cover")}
                className="hidden"
              />
            </label>

            <label className="group absolute -bottom-7 left-5 flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-[#171521] bg-[#201B2B] shadow-lg">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Camera className="h-5 w-5 text-[#C084FC]" />
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileChange(e, "avatar")}
                className="hidden"
              />
            </label>
          </div>
          <p className="text-xs text-[#A6A0B5]">
            Avatar image is optional — a default Graphite Violet avatar will be generated if skipped.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6A0B5]" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-3 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
                Username
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6A0B5]" />
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, username: e.target.value }))
                  }
                  placeholder="alex_creates"
                  className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-3 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A6A0B5]" />
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="alex@example.com"
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-3 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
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
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] py-2.5 pr-11 pl-10 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#A6A0B5] hover:text-[#F5F3FA]"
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
            className="btn-violet-gradient mt-2 flex w-full items-center justify-center rounded-xl py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? <LoadingSpinner size="sm" /> : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A6A0B5]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#C084FC] transition hover:text-[#9B5CFF]"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

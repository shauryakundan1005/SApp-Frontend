import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Play,
  PlusSquare,
  Bell,
  LayoutDashboard,
  Library,
  Settings,
  LogOut,
  LogIn,
  Tv,
  Search,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import SearchBar from "./SearchBar";

export default function Navbar({ onToggleSidebar }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    toast.success("Signed out successfully");
    navigate("/");
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-all duration-200 ${
        scrolled
          ? "border-[rgba(255,255,255,0.1)] bg-[#08080B]/95 shadow-lg shadow-black/40 backdrop-blur-xl"
          : "border-[rgba(255,255,255,0.06)] bg-[#08080B]/85 backdrop-blur-md"
      }`}
    >
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-7">
        {/* Left: Sidebar toggle + Search */}
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#A1A1AA] transition hover:bg-[#15151B] hover:text-[#F5F5F7] active:scale-95"
            aria-label="Toggle navigation sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile Brand */}
          <Link to="/" className="flex items-center lg:hidden">
            <span className="font-brand text-lg font-bold tracking-wider text-[#F5F5F7]">
              S<span className="text-[#A78BFA]">App</span>
            </span>
          </Link>

          <div className="hidden flex-1 md:block">
            <SearchBar />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#A1A1AA] transition hover:bg-[#15151B] hover:text-[#F5F5F7] md:hidden"
            aria-label="Toggle search"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            to={isAuthenticated ? "/upload" : "/login"}
            title="Upload video"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#A1A1AA] transition hover:bg-[#15151B] hover:text-[#C084FC] active:scale-95"
            aria-label="Create or upload video"
          >
            <PlusSquare className="h-5 w-5" />
          </Link>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-[#A1A1AA] transition hover:bg-[#15151B] hover:text-[#C084FC] active:scale-95"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="glass-surface absolute right-0 mt-2 w-72 rounded-2xl p-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-2.5">
                    <span className="text-sm font-semibold text-[#F5F5F7]">
                      Notifications
                    </span>
                  </div>
                  <div className="py-5 text-center">
                    <Bell className="mx-auto mb-2 h-6 w-6 text-[#71717A]" />
                    <p className="text-sm font-medium text-[#F5F5F7]">
                      You&apos;re all caught up
                    </p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      Real-time notification feeds are not enabled on this server.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Account Menu */}
          {isAuthenticated && user ? (
            <div className="relative ml-1" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center rounded-full p-0.5 ring-2 ring-[#9147FF]/35 transition hover:ring-[#C084FC] active:scale-95"
                aria-label="Account menu"
              >
                <img
                  src={user.avatar}
                  alt={user.fullName}
                  className="h-8 w-8 rounded-full object-cover"
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="glass-surface absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl py-2 shadow-2xl"
                  >
                    <div className="border-b border-[rgba(255,255,255,0.08)] px-4 py-3">
                      <p className="truncate text-sm font-semibold text-[#F5F5F7]">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-[#A1A1AA]">
                        @{user.username}
                      </p>
                    </div>

                    <div className="py-1.5">
                      <Link
                        to={`/channel/${user.username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[#F5F5F7] transition hover:bg-[#15151B]"
                      >
                        <Tv className="h-4 w-4 text-[#C084FC]" />
                        Your Channel
                      </Link>
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[#F5F5F7] transition hover:bg-[#15151B]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#C084FC]" />
                        Creator Dashboard
                      </Link>
                      <Link
                        to="/library"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[#F5F5F7] transition hover:bg-[#15151B]"
                      >
                        <Library className="h-4 w-4 text-[#C084FC]" />
                        Your Library
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-[#F5F5F7] transition hover:bg-[#15151B]"
                      >
                        <Settings className="h-4 w-4 text-[#C084FC]" />
                        Profile & Settings
                      </Link>
                    </div>

                    <div className="border-t border-[rgba(255,255,255,0.08)] pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-rose-400 transition hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn-violet-gradient ml-1 inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-sm"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-[rgba(255,255,255,0.06)] px-4 py-2.5 md:hidden"
          >
            <SearchBar />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  MoreVertical,
  ListPlus,
  Share2,
  User as UserIcon,
  Clock,
} from "lucide-react";
import { formatDuration, formatTimeAgo, formatViews } from "../../utils/format";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function VideoCard({ video, onSaveToPlaylist }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    const url = `${window.location.origin}/watch/${video._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Video link copied to clipboard");
    } catch {
      toast.info(url);
    }
  };

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    if (!isAuthenticated) {
      toast.info("Sign in to save videos to playlists");
      navigate("/login");
      return;
    }
    onSaveToPlaylist?.(video);
  };

  const owner = video.owner || {};

  return (
    <motion.article
      variants={cardVariants}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#101014] p-2.5 shadow-sm transition-colors duration-200 hover:border-[#9147FF]/45 hover:bg-[#15151B] hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
    >
      {/* Thumbnail */}
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#08080B]"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='%23101014'/%3E%3Ccircle cx='320' cy='180' r='36' fill='%235B21B6' opacity='0.85'/%3E%3Cpolygon points='310,164 310,196 338,180' fill='%23F5F5F7'/%3E%3C/svg%3E";
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        <span className="absolute right-2 bottom-2 rounded-md bg-[#050505]/85 px-1.5 py-0.5 text-[11px] font-semibold text-[#F5F5F7] backdrop-blur-sm">
          {formatDuration(video.duration)}
        </span>
      </Link>

      {/* Info */}
      <div className="mt-3 flex flex-1 flex-col justify-between px-1 pb-1">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/watch/${video._id}`} className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-[#F5F5F7] transition-colors duration-150 group-hover:text-[#C084FC]">
              {video.title}
            </h3>
          </Link>

          {/* Three-dot options menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen((prev) => !prev);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#71717A] transition hover:bg-white/10 hover:text-[#F5F5F7]"
              aria-label="Video options"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="glass-surface absolute right-0 bottom-full z-30 mb-1 w-48 overflow-hidden rounded-xl py-1.5 shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={handleSaveClick}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#F5F5F7] transition hover:bg-[#15151B]"
                  >
                    <ListPlus className="h-4 w-4 text-[#C084FC]" />
                    Save to playlist
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveClick}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#F5F5F7] transition hover:bg-[#15151B]"
                  >
                    <Clock className="h-4 w-4 text-[#C084FC]" />
                    Save to Watch Later
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#F5F5F7] transition hover:bg-[#15151B]"
                  >
                    <Share2 className="h-4 w-4 text-[#C084FC]" />
                    Share link
                  </button>
                  {owner.username && (
                    <Link
                      to={`/channel/${owner.username}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#F5F5F7] transition hover:bg-[#15151B]"
                    >
                      <UserIcon className="h-4 w-4 text-[#C084FC]" />
                      View channel
                    </Link>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-1 text-xs text-[#A1A1AA]">
          {formatViews(video.views)} views · {formatTimeAgo(video.createdAt)}
        </p>

        {/* Channel Row */}
        <Link
          to={owner.username ? `/channel/${owner.username}` : "#"}
          className="mt-3 flex items-center gap-2.5 pt-1"
        >
          <img
            src={owner.avatar}
            alt={owner.fullName || owner.username || "Creator"}
            loading="lazy"
            className="h-7 w-7 shrink-0 rounded-full border border-[rgba(255,255,255,0.1)] object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#F5F5F7] transition-colors hover:text-[#C084FC]">
              {owner.fullName || owner.username || "Creator"}
            </p>
            {owner.username && (
              <p className="truncate text-[11px] text-[#71717A]">
                @{owner.username}
              </p>
            )}
          </div>
        </Link>
      </div>
    </motion.article>
  );
}

import { useEffect, useState, useCallback, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronUp,
  ChevronDown,
  MessageSquare,
  Share2,
  Volume2,
  VolumeX,
  Zap,
  X,
} from "lucide-react";
import { videoApi } from "../api/video.api";
import { useToast } from "../context/ToastContext";
import { formatViews, getErrorMessage } from "../utils/format";
import LikeButton from "../components/interaction/LikeButton";
import SubscribeButton from "../components/channel/SubscribeButton";
import CommentSection from "../components/interaction/CommentSection";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";

export default function ShortsPage() {
  const [searchParams] = useSearchParams();
  const initialVideoId = searchParams.get("v");
  const { toast } = useToast();

  const [shorts, setShorts] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeDetails, setActiveDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  const videoRef = useRef(null);

  const loadShorts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await videoApi.getAllVideos({
        page: 1,
        limit: 25,
        sortBy: "createdAt",
        sortType: "desc",
      });
      const allVideos = res.data?.data?.videos || [];
      const shortOnes = allVideos.filter(
        (v) => v.duration > 0 && v.duration <= 60
      );

      let list = shortOnes;
      if (shortOnes.length === 0 && allVideos.length > 0) {
        list = allVideos;
        setIsFallbackMode(true);
      } else {
        setIsFallbackMode(false);
      }

      setShorts(list);
      if (initialVideoId) {
        const idx = list.findIndex((v) => v._id === initialVideoId);
        if (idx >= 0) setActiveIndex(idx);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load Shorts"));
    } finally {
      setLoading(false);
    }
  }, [initialVideoId]);

  useEffect(() => {
    loadShorts();
  }, [loadShorts]);

  const currentShort = shorts[activeIndex];

  useEffect(() => {
    if (!currentShort?._id) return;
    let active = true;
    (async () => {
      try {
        const res = await videoApi.getVideoById(currentShort._id);
        if (active) setActiveDetails(res.data.data);
      } catch {
        if (active) setActiveDetails(currentShort);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentShort]);

  const goNext = useCallback(() => {
    setCommentsOpen(false);
    setActiveIndex((prev) => Math.min(shorts.length - 1, prev + 1));
  }, [shorts.length]);

  const goPrev = useCallback(() => {
    setCommentsOpen(false);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  const handleTogglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) videoRef.current.play();
    else videoRef.current.pause();
  };

  const handleShare = async () => {
    if (!currentShort) return;
    const url = `${window.location.origin}/watch/${currentShort._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Short link copied");
    } catch {
      toast.info(url);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading Shorts..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <ErrorState message={error} onRetry={loadShorts} />
      </div>
    );
  }

  if (!shorts.length) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <EmptyState
          icon={Zap}
          title="No Shorts available yet"
          description="Upload a short video (60 seconds or under) to see it here."
        />
      </div>
    );
  }

  const displayVideo = activeDetails || currentShort;

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-6 py-2 lg:flex-row">
      <div className="relative flex items-center gap-4">
        {/* Vertical Player Container */}
        <div className="relative h-[78vh] max-h-[760px] w-[340px] overflow-hidden rounded-3xl border border-[#A78BFA]/25 bg-black shadow-2xl shadow-[#7C3AED]/20 sm:w-[390px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentShort._id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.2 }}
              className="relative h-full w-full"
            >
              <video
                ref={videoRef}
                src={currentShort.videoFile}
                poster={currentShort.thumbnail}
                autoPlay
                loop
                muted={muted}
                playsInline
                onClick={handleTogglePlay}
                className="h-full w-full cursor-pointer object-cover"
              />

              {/* Top Overlay */}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0A10]/70 px-3 py-1 text-xs font-semibold text-[#C084FC] backdrop-blur-sm">
                  <Zap className="h-3.5 w-3.5 fill-[#C084FC]" />
                  {isFallbackMode ? "Short Feed" : "Shorts"}
                </span>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0A10]/70 text-white backdrop-blur-sm transition hover:bg-[#9B5CFF]"
                  aria-label={muted ? "Unmute" : "Mute"}
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Bottom Info Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-5 pt-16">
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <Link
                    to={`/channel/${displayVideo.owner?.username}`}
                    className="flex items-center gap-2"
                  >
                    <img
                      src={displayVideo.owner?.avatar}
                      alt={displayVideo.owner?.fullName}
                      className="h-9 w-9 rounded-full border border-[#C084FC]/40 object-cover"
                    />
                    <span className="text-sm font-semibold text-white">
                      @{displayVideo.owner?.username}
                    </span>
                  </Link>
                  {displayVideo.owner?._id && (
                    <SubscribeButton
                      channelId={displayVideo.owner._id}
                      initialSubscribed={Boolean(displayVideo.owner?.isSubscribed)}
                      className="px-3 py-1 text-xs"
                    />
                  )}
                </div>

                <p className="mt-2.5 line-clamp-2 text-sm font-medium text-white">
                  {displayVideo.title}
                </p>
                <p className="mt-1 text-xs text-[#A6A0B5]">
                  {formatViews(displayVideo.views)} views
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Action Rail */}
        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={activeIndex === 0}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A78BFA]/20 bg-[#171521] text-[#F5F3FA] transition hover:border-[#9B5CFF] hover:bg-[#201B2B] disabled:opacity-30"
            aria-label="Previous short"
          >
            <ChevronUp className="h-5 w-5" />
          </button>

          <LikeButton
            key={`like-${displayVideo._id}-${displayVideo.isLiked}`}
            targetType="video"
            targetId={displayVideo._id}
            initialLiked={Boolean(displayVideo.isLiked)}
            initialCount={displayVideo.likesCount || 0}
          />

          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A78BFA]/20 bg-[#171521] text-[#F5F3FA] transition hover:border-[#9B5CFF] hover:bg-[#201B2B]"
            aria-label="Toggle comments"
          >
            <MessageSquare className="h-5 w-5 text-[#C084FC]" />
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A78BFA]/20 bg-[#171521] text-[#F5F3FA] transition hover:border-[#9B5CFF] hover:bg-[#201B2B]"
            aria-label="Share short"
          >
            <Share2 className="h-5 w-5 text-[#C084FC]" />
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={activeIndex === shorts.length - 1}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A78BFA]/20 bg-[#171521] text-[#F5F3FA] transition hover:border-[#9B5CFF] hover:bg-[#201B2B] disabled:opacity-30"
            aria-label="Next short"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Comments Side Panel */}
      {commentsOpen && (
        <div className="h-[70vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#A78BFA]/20 bg-[#171521] p-5 shadow-2xl">
          <div className="mb-4 flex items-center justify-between border-b border-[#A78BFA]/15 pb-3">
            <span className="font-display text-base font-bold text-[#F5F3FA]">
              Comments
            </span>
            <button
              type="button"
              onClick={() => setCommentsOpen(false)}
              className="rounded-lg p-1 text-[#A6A0B5] hover:bg-[#201B2B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CommentSection videoId={currentShort._id} />
        </div>
      )}
    </div>
  );
}

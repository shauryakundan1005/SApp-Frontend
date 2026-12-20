import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ListPlus, Share2, ChevronDown, ChevronUp } from "lucide-react";
import { videoApi } from "../api/video.api";
import { libraryApi } from "../api/library.api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  formatDate,
  formatDuration,
  formatTimeAgo,
  formatViews,
  getErrorMessage,
} from "../utils/format";
import VideoPlayer from "../components/video/VideoPlayer";
import LikeButton from "../components/interaction/LikeButton";
import SubscribeButton from "../components/channel/SubscribeButton";
import CommentSection from "../components/interaction/CommentSection";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorState from "../components/ui/ErrorState";

export default function WatchPage() {
  const { videoId } = useParams();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [descExpanded, setDescExpanded] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [subCount, setSubCount] = useState(0);

  const loadVideo = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [videoRes, recRes] = await Promise.all([
        videoApi.getVideoById(videoId),
        videoApi.getAllVideos({ page: 1, limit: 10, sortBy: "views", sortType: "desc" }),
      ]);
      const v = videoRes.data.data;
      setVideo(v);
      setSubCount(v.owner?.subscribersCount || 0);
      setRecommended(
        (recRes.data?.data?.videos || []).filter((item) => item._id !== videoId)
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load this video."));
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadVideo();
  }, [loadVideo]);

  const handleFirstPlay = async () => {
    try {
      const res = await videoApi.incrementViews(videoId);
      if (res.data?.data?.views !== undefined) {
        setVideo((prev) =>
          prev ? { ...prev, views: res.data.data.views } : prev
        );
      }
      if (isAuthenticated) {
        await libraryApi.addToWatchHistory(videoId);
      }
    } catch {
      // Non-blocking analytics call
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Video link copied to clipboard");
    } catch {
      toast.info(url);
    }
  };

  const handleSaveClick = () => {
    if (!isAuthenticated) {
      toast.info("Sign in to save videos to playlists");
      navigate("/login");
      return;
    }
    setShowPlaylistModal(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading video..." />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <ErrorState
          title="Video unavailable"
          message={error || "This video may have been removed or set to private."}
          onRetry={loadVideo}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-7 lg:grid-cols-12">
      {/* Main Column */}
      <div className="space-y-5 lg:col-span-8">
        <VideoPlayer
          src={video.videoFile}
          poster={video.thumbnail}
          title={video.title}
          onFirstPlay={handleFirstPlay}
        />

        <div>
          <h1 className="font-display text-xl font-bold text-[#F5F3FA] sm:text-2xl">
            {video.title}
          </h1>

          {/* Channel + Actions Bar */}
          <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#A78BFA]/15 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <Link to={`/channel/${video.owner?.username}`}>
                <img
                  src={video.owner?.avatar}
                  alt={video.owner?.fullName}
                  className="h-11 w-11 rounded-full border border-[#A78BFA]/25 object-cover"
                />
              </Link>
              <div>
                <Link
                  to={`/channel/${video.owner?.username}`}
                  className="font-semibold text-[#F5F3FA] transition hover:text-[#C084FC]"
                >
                  {video.owner?.fullName}
                </Link>
                <p className="text-xs text-[#A6A0B5]">
                  {formatViews(subCount)} subscribers
                </p>
              </div>
              <SubscribeButton
                channelId={video.owner?._id}
                initialSubscribed={Boolean(video.owner?.isSubscribed)}
                onSubscriptionChange={(sub) =>
                  setSubCount((c) => (sub ? c + 1 : Math.max(0, c - 1)))
                }
                className="ml-2"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <LikeButton
                targetType="video"
                targetId={video._id}
                initialLiked={Boolean(video.isLiked)}
                initialCount={video.likesCount || 0}
              />

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#101014] px-4 py-2 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#8B5CF6]/40 hover:bg-[#15151B]"
              >
                <Share2 className="h-4 w-4 text-[#A78BFA]" />
                Share
              </button>

              <button
                type="button"
                onClick={handleSaveClick}
                className="inline-flex items-center gap-2 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#101014] px-4 py-2 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#8B5CF6]/40 hover:bg-[#15151B]"
              >
                <ListPlus className="h-4 w-4 text-[#A78BFA]" />
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Description Card */}
        <div className="rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#F5F3FA]">
            <span>{formatViews(video.views)} views</span>
            <span>·</span>
            <span>{formatDate(video.createdAt)}</span>
          </div>
          <p
            className={`mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#A6A0B5] ${
              descExpanded ? "" : "line-clamp-3"
            }`}
          >
            {video.description}
          </p>
          {video.description?.length > 160 && (
            <button
              type="button"
              onClick={() => setDescExpanded((prev) => !prev)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C084FC] hover:underline"
            >
              {descExpanded ? (
                <>
                  Show less <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show more <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Comments */}
        <CommentSection videoId={video._id} />
      </div>

      {/* Recommended Sidebar */}
      <aside className="space-y-4 lg:col-span-4">
        <h2 className="font-display text-base font-bold text-[#F5F3FA]">
          Up Next
        </h2>
        <div className="space-y-3">
          {recommended.map((item) => (
            <Link
              key={item._id}
              to={`/watch/${item._id}`}
              className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-[#171521]"
            >
              <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-[#171521]">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
                <span className="absolute right-1.5 bottom-1.5 rounded bg-[#0B0A10]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#F5F3FA]">
                  {formatDuration(item.duration)}
                </span>
              </div>
              <div className="min-w-0 flex-1 py-0.5">
                <h3 className="line-clamp-2 text-sm font-semibold text-[#F5F3FA] transition group-hover:text-[#C084FC]">
                  {item.title}
                </h3>
                <p className="mt-1 truncate text-xs text-[#A6A0B5]">
                  {item.owner?.fullName}
                </p>
                <p className="mt-0.5 text-xs text-[#A6A0B5]/80">
                  {formatViews(item.views)} views · {formatTimeAgo(item.createdAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </aside>

      {showPlaylistModal && (
        <SaveToPlaylistModal
          video={video}
          onClose={() => setShowPlaylistModal(false)}
        />
      )}
    </div>
  );
}

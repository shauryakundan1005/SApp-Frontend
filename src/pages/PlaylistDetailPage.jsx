import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ListVideo, Trash2, Play, Lock, Globe } from "lucide-react";
import { libraryApi } from "../api/library.api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDuration, formatViews, getErrorMessage } from "../utils/format";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";

export default function PlaylistDetailPage() {
  const { playlistId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [playlist, setPlaylist] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [plRes, vidRes] = await Promise.all([
        libraryApi.getPlaylistById(playlistId),
        libraryApi.getPlaylistVideos(playlistId, { page: 1, limit: 50 }),
      ]);
      setPlaylist(plRes.data.data);
      setVideos(vidRes.data?.data?.videos || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load playlist"));
    } finally {
      setLoading(false);
    }
  }, [playlistId]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  const handleRemoveVideo = async (videoId) => {
    try {
      await libraryApi.removeVideoFromPlaylist(playlistId, videoId);
      setVideos((prev) => prev.filter((v) => v._id !== videoId));
      toast.info("Removed from playlist");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to remove video"));
    }
  };

  const handleDeletePlaylist = async () => {
    try {
      await libraryApi.deletePlaylist(playlistId);
      toast.info("Playlist deleted");
      navigate("/library?tab=playlists");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete playlist"));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading playlist..." />
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <ErrorState title="Playlist unavailable" message={error} onRetry={loadPlaylist} />
      </div>
    );
  }

  const isOwner = user?._id === playlist.owner?._id;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#A78BFA]/20 bg-[#171521] p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#C084FC] text-white shadow-lg">
            <ListVideo className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
                {playlist.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#201B2B] px-2.5 py-0.5 text-xs text-[#A6A0B5]">
                {playlist.isPublic ? (
                  <>
                    <Globe className="h-3 w-3" /> Public
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Private
                  </>
                )}
              </span>
            </div>
            {playlist.description && (
              <p className="mt-1 text-sm text-[#A6A0B5]">
                {playlist.description}
              </p>
            )}
            <p className="mt-2 text-xs text-[#A6A0B5]">
              By{" "}
              <Link
                to={`/channel/${playlist.owner?.username}`}
                className="font-semibold text-[#C084FC] hover:underline"
              >
                {playlist.owner?.fullName}
              </Link>{" "}
              · {videos.length} videos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {videos[0] && (
            <Link
              to={`/watch/${videos[0]._id}`}
              className="btn-violet-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
            >
              <Play className="h-4 w-4 fill-white" />
              Play All
            </Link>
          )}
          {isOwner && (
            <button
              type="button"
              onClick={handleDeletePlaylist}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {videos.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="This playlist is empty"
          description="Save videos from any watch page or video card menu."
        />
      ) : (
        <div className="space-y-3">
          {videos.map((v, idx) => (
            <div
              key={v._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#A78BFA]/10 bg-[#171521] p-3 transition hover:border-[#9B5CFF]/35 sm:flex-row sm:items-center"
            >
              <Link
                to={`/watch/${v._id}`}
                className="flex min-w-0 flex-1 items-center gap-4"
              >
                <span className="w-6 text-center text-sm font-semibold text-[#A6A0B5]">
                  {idx + 1}
                </span>
                <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-[#111019]">
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {formatDuration(v.duration)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-[#F5F3FA]">
                    {v.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#A6A0B5]">
                    {v.owner?.fullName} · {formatViews(v.views)} views
                  </p>
                </div>
              </Link>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => handleRemoveVideo(v._id)}
                  className="inline-flex items-center gap-1.5 self-end rounded-xl px-3 py-1.5 text-xs font-medium text-[#A6A0B5] transition hover:bg-rose-500/15 hover:text-rose-300 sm:self-center"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

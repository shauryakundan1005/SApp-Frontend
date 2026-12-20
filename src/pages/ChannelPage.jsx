import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { Film, ListVideo, Zap, Plus, Lock, Globe } from "lucide-react";
import { authApi } from "../api/auth.api";
import { videoApi } from "../api/video.api";
import { libraryApi } from "../api/library.api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, formatViews, getErrorMessage } from "../utils/format";
import SubscribeButton from "../components/channel/SubscribeButton";
import VideoGrid from "../components/video/VideoGrid";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";

export default function ChannelPage() {
  const { username } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [activeTab, setActiveTab] = useState("videos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subCount, setSubCount] = useState(0);
  const [playlistVideo, setPlaylistVideo] = useState(null);

  const [newPlName, setNewPlName] = useState("");
  const [creatingPl, setCreatingPl] = useState(false);

  const loadChannel = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const chRes = await authApi.getChannelProfile(username);
      const ch = chRes.data.data;
      setChannel(ch);
      setSubCount(ch.subscribersCount || 0);

      const [vidRes, plRes] = await Promise.all([
        videoApi.getVideosByUser(ch._id, { page: 1, limit: 30 }),
        libraryApi.getUserPlaylists(ch._id, { page: 1, limit: 20 }),
      ]);
      setVideos(vidRes.data?.data?.videos || []);
      setPlaylists(plRes.data?.data?.playlists || []);
    } catch (err) {
      setError(getErrorMessage(err, "Channel not found"));
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadChannel();
  }, [loadChannel]);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlName.trim()) return;
    setCreatingPl(true);
    try {
      const res = await libraryApi.createPlaylist({
        name: newPlName.trim(),
        isPublic: true,
      });
      setPlaylists((prev) => [{ ...res.data.data, totalVideos: 0 }, ...prev]);
      setNewPlName("");
      toast.success("Playlist created");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create playlist"));
    } finally {
      setCreatingPl(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading channel..." />
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <ErrorState title="Channel unavailable" message={error} onRetry={loadChannel} />
      </div>
    );
  }

  const isOwnChannel = user?._id === channel._id;
  const shortsVideos = videos.filter((v) => v.duration > 0 && v.duration <= 60);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Banner */}
      <div className="overflow-hidden rounded-3xl border border-[#A78BFA]/15 bg-[#171521]">
        <div className="h-40 w-full bg-gradient-to-r from-[#201B2B] via-[#171521] to-[#201B2B] sm:h-52">
          {channel.coverImage && (
            <img
              src={channel.coverImage}
              alt={`${channel.fullName} banner`}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <img
              src={channel.avatar}
              alt={channel.fullName}
              className="-mt-12 h-24 w-24 shrink-0 rounded-full border-4 border-[#171521] object-cover shadow-xl sm:-mt-14 sm:h-28 sm:w-28"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
                {channel.fullName}
              </h1>
              <p className="text-sm text-[#A6A0B5]">
                @{channel.username} · {formatViews(subCount)} subscribers ·{" "}
                {videos.length} videos
              </p>
              <p className="mt-1 text-xs text-[#A6A0B5]/80">
                Joined {formatDate(channel.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isOwnChannel ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-xl border border-[#A78BFA]/25 bg-[#201B2B] px-4 py-2 text-sm font-semibold text-[#F5F3FA] transition hover:border-[#9B5CFF]"
                >
                  Manage Studio
                </Link>
                <Link
                  to="/profile"
                  className="btn-violet-gradient rounded-xl px-4 py-2 text-sm font-semibold text-white"
                >
                  Customize
                </Link>
              </>
            ) : (
              <SubscribeButton
                channelId={channel._id}
                initialSubscribed={Boolean(channel.isSubscribed)}
                onSubscriptionChange={(sub) =>
                  setSubCount((c) => (sub ? c + 1 : Math.max(0, c - 1)))
                }
              />
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#A78BFA]/15 pb-3">
        {[
          { id: "videos", label: "Videos", icon: Film, count: videos.length },
          { id: "shorts", label: "Shorts", icon: Zap, count: shortsVideos.length },
          { id: "playlists", label: "Playlists", icon: ListVideo, count: playlists.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[#9B5CFF]/20 text-[#C084FC] ring-1 ring-[#9B5CFF]/40"
                  : "text-[#A6A0B5] hover:bg-[#171521] hover:text-[#F5F3FA]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              <span className="rounded-full bg-[#201B2B] px-2 py-0.5 text-xs text-[#A6A0B5]">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "videos" && (
        <VideoGrid
          videos={videos}
          emptyTitle="No videos uploaded yet"
          emptyDescription="This creator hasn't published any videos yet."
          onSaveToPlaylist={setPlaylistVideo}
        />
      )}

      {activeTab === "shorts" && (
        <VideoGrid
          videos={shortsVideos}
          emptyTitle="No Shorts yet"
          emptyDescription="Short-form videos (60s or less) will appear here."
          onSaveToPlaylist={setPlaylistVideo}
        />
      )}

      {activeTab === "playlists" && (
        <div className="space-y-5">
          {isOwnChannel && (
            <form
              onSubmit={handleCreatePlaylist}
              className="flex max-w-md items-center gap-2"
            >
              <input
                type="text"
                value={newPlName}
                onChange={(e) => setNewPlName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/60 focus:border-[#9B5CFF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={creatingPl || !newPlName.trim()}
                className="btn-violet-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Create
              </button>
            </form>
          )}

          {playlists.length === 0 ? (
            <EmptyState
              icon={ListVideo}
              title="No playlists yet"
              description="Playlists created by this channel will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {playlists.map((pl) => (
                <Link
                  key={pl._id}
                  to={`/playlist/${pl._id}`}
                  className="group rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-5 transition hover:border-[#9B5CFF]/45 hover:bg-[#201B2B]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9B5CFF]/15 text-[#C084FC]">
                      <ListVideo className="h-5 w-5" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#111019] px-2.5 py-1 text-[11px] text-[#A6A0B5]">
                      {pl.isPublic ? (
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
                  <h3 className="mt-4 font-display text-base font-bold text-[#F5F3FA] group-hover:text-[#C084FC]">
                    {pl.name}
                  </h3>
                  {pl.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#A6A0B5]">
                      {pl.description}
                    </p>
                  )}
                  <p className="mt-3 text-xs font-medium text-[#C084FC]">
                    {pl.totalVideos ?? pl.videos?.length ?? 0} videos
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {playlistVideo && (
        <SaveToPlaylistModal
          video={playlistVideo}
          onClose={() => setPlaylistVideo(null)}
        />
      )}
    </div>
  );
}

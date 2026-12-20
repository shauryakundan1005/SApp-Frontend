import { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  History,
  ThumbsUp,
  Clock,
  ListVideo,
  Users,
  Trash2,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { libraryApi } from "../api/library.api";
import { interactionApi } from "../api/interaction.api";
import { getErrorMessage } from "../utils/format";
import VideoGrid from "../components/video/VideoGrid";
import ChannelCard from "../components/channel/ChannelCard";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";

const TABS = [
  { id: "history", label: "Watch History", icon: History },
  { id: "liked", label: "Liked Videos", icon: ThumbsUp },
  { id: "watch-later", label: "Watch Later", icon: Clock },
  { id: "playlists", label: "Playlists", icon: ListVideo },
  { id: "subscriptions", label: "Subscriptions", icon: Users },
];

export default function LibraryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get("tab") || "history";

  const [history, setHistory] = useState([]);
  const [likedVideos, setLikedVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [watchLaterVideos, setWatchLaterVideos] = useState([]);
  const [watchLaterPlaylist, setWatchLaterPlaylist] = useState(null);
  const [channels, setChannels] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playlistVideo, setPlaylistVideo] = useState(null);
  const [newPlName, setNewPlName] = useState("");

  const loadTab = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError("");
    try {
      if (activeTab === "history") {
        const res = await libraryApi.getWatchHistory({ page: 1, limit: 30 });
        setHistory(res.data?.data?.history || []);
      } else if (activeTab === "liked") {
        const res = await interactionApi.getLikedVideos({ page: 1, limit: 30 });
        setLikedVideos(res.data?.data?.videos || []);
      } else if (activeTab === "playlists" || activeTab === "watch-later") {
        const res = await libraryApi.getUserPlaylists(user._id, {
          page: 1,
          limit: 30,
        });
        const pls = res.data?.data?.playlists || [];
        setPlaylists(pls);
        if (activeTab === "watch-later") {
          const wl = pls.find(
            (p) => p.name.toLowerCase() === "watch later"
          );
          setWatchLaterPlaylist(wl || null);
          if (wl) {
            const vidRes = await libraryApi.getPlaylistVideos(wl._id, {
              page: 1,
              limit: 30,
            });
            setWatchLaterVideos(vidRes.data?.data?.videos || []);
          } else {
            setWatchLaterVideos([]);
          }
        }
      } else if (activeTab === "subscriptions") {
        const res = await interactionApi.getSubscribedChannels(user._id, {
          page: 1,
          limit: 30,
        });
        setChannels(res.data?.data?.channels || []);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load library data"));
    } finally {
      setLoading(false);
    }
  }, [activeTab, user?._id]);

  useEffect(() => {
    loadTab();
  }, [loadTab]);

  const handleClearHistory = async () => {
    try {
      await libraryApi.clearWatchHistory();
      setHistory([]);
      toast.info("Watch history cleared");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to clear watch history"));
    }
  };

  const handleCreateWatchLater = async () => {
    try {
      const res = await libraryApi.createPlaylist({
        name: "Watch Later",
        description: "Saved videos to watch later",
        isPublic: false,
      });
      setWatchLaterPlaylist(res.data.data);
      toast.success("Watch Later playlist created");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create Watch Later"));
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlName.trim()) return;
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
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
            Your Library
          </h1>
          <p className="mt-1 text-sm text-[#A6A0B5]">
            Watch history, liked videos, playlists, and subscriptions
          </p>
        </div>

        {activeTab === "history" && history.length > 0 && (
          <button
            type="button"
            onClick={handleClearHistory}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" />
            Clear Watch History
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-[#A78BFA]/15 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSearchParams({ tab: t.id })}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[#9B5CFF]/20 text-[#C084FC] ring-1 ring-[#9B5CFF]/40"
                  : "text-[#A6A0B5] hover:bg-[#171521] hover:text-[#F5F3FA]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" label="Loading..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTab} />
      ) : activeTab === "history" ? (
        <VideoGrid
          videos={history}
          emptyTitle="No watch history yet"
          emptyDescription="Videos you watch will appear here."
          onSaveToPlaylist={setPlaylistVideo}
        />
      ) : activeTab === "liked" ? (
        <VideoGrid
          videos={likedVideos}
          emptyTitle="No liked videos yet"
          emptyDescription="Like videos while watching to save them here."
          onSaveToPlaylist={setPlaylistVideo}
        />
      ) : activeTab === "watch-later" ? (
        !watchLaterPlaylist ? (
          <EmptyState
            icon={Clock}
            title="Watch Later is not set up yet"
            description="Create a private Watch Later playlist to queue videos for later."
            action={
              <button
                type="button"
                onClick={handleCreateWatchLater}
                className="btn-violet-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              >
                Create Watch Later Playlist
              </button>
            }
          />
        ) : (
          <VideoGrid
            videos={watchLaterVideos}
            emptyTitle="Watch Later is empty"
            emptyDescription="Use the three-dot menu on any video to save it to Watch Later."
            onSaveToPlaylist={setPlaylistVideo}
          />
        )
      ) : activeTab === "playlists" ? (
        <div className="space-y-5">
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
              disabled={!newPlName.trim()}
              className="btn-violet-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Create
            </button>
          </form>

          {playlists.length === 0 ? (
            <EmptyState
              icon={ListVideo}
              title="No playlists yet"
              description="Create your first playlist above."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {playlists.map((pl) => (
                <Link
                  key={pl._id}
                  to={`/playlist/${pl._id}`}
                  className="rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-5 transition hover:border-[#9B5CFF]/45 hover:bg-[#201B2B]"
                >
                  <h3 className="font-display text-base font-bold text-[#F5F3FA]">
                    {pl.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#A6A0B5]">
                    {pl.isPublic ? "Public" : "Private"} ·{" "}
                    {pl.totalVideos ?? pl.videos?.length ?? 0} videos
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscriptions yet"
          description="Subscribe to creators to see them listed here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((ch) => (
            <ChannelCard key={ch._id} channel={ch} />
          ))}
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

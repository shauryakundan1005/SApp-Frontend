import { useEffect, useState } from "react";
import { Check, Plus, X, ListVideo } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { libraryApi } from "../../api/library.api";
import { getErrorMessage } from "../../utils/format";
import LoadingSpinner from "../ui/LoadingSpinner";

export default function SaveToPlaylistModal({ video, onClose }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user?._id || !video?._id) return;
    let active = true;
    (async () => {
      try {
        const res = await libraryApi.getUserPlaylists(user._id, { limit: 50 });
        if (active) {
          setPlaylists(res.data?.data?.playlists || []);
        }
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load playlists"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?._id, video?._id, toast]);

  const isVideoInPlaylist = (playlist) =>
    (playlist.videos || []).some(
      (id) => id === video._id || id?._id === video._id
    );

  const handleTogglePlaylist = async (playlist) => {
    setBusyId(playlist._id);
    const inPlaylist = isVideoInPlaylist(playlist);
    try {
      if (inPlaylist) {
        await libraryApi.removeVideoFromPlaylist(playlist._id, video._id);
        setPlaylists((prev) =>
          prev.map((p) =>
            p._id === playlist._id
              ? { ...p, videos: p.videos.filter((id) => id !== video._id) }
              : p
          )
        );
        toast.info(`Removed from "${playlist.name}"`);
      } else {
        await libraryApi.addVideoToPlaylist(playlist._id, video._id);
        setPlaylists((prev) =>
          prev.map((p) =>
            p._id === playlist._id
              ? { ...p, videos: [...(p.videos || []), video._id] }
              : p
          )
        );
        toast.success(`Saved to "${playlist.name}"`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update playlist"));
    } finally {
      setBusyId(null);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const res = await libraryApi.createPlaylist({
        name: trimmed,
        isPublic: true,
      });
      const created = res.data.data;
      await libraryApi.addVideoToPlaylist(created._id, video._id);
      setPlaylists((prev) => [
        { ...created, videos: [video._id] },
        ...prev,
      ]);
      setNewName("");
      toast.success(`Created "${trimmed}" and saved video`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to create playlist"));
    } finally {
      setCreating(false);
    }
  };

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#A78BFA]/20 bg-[#171521] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#A78BFA]/15 pb-3">
          <div className="flex items-center gap-2">
            <ListVideo className="h-5 w-5 text-[#C084FC]" />
            <h3 className="font-display text-base font-semibold text-[#F5F3FA]">
              Save video to...
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#A6A0B5] hover:bg-[#201B2B] hover:text-[#F5F3FA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 max-h-60 space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <LoadingSpinner size="sm" label="Loading your playlists..." />
          ) : playlists.length === 0 ? (
            <p className="py-4 text-center text-sm text-[#A6A0B5]">
              You have no playlists yet. Create one below!
            </p>
          ) : (
            playlists.map((pl) => {
              const checked = isVideoInPlaylist(pl);
              return (
                <button
                  key={pl._id}
                  type="button"
                  disabled={busyId === pl._id}
                  onClick={() => handleTogglePlaylist(pl)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#A78BFA]/10 bg-[#111019] px-3.5 py-2.5 text-left transition hover:border-[#9B5CFF]/40"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-medium text-[#F5F3FA]">
                      {pl.name}
                    </p>
                    <p className="text-xs text-[#A6A0B5]">
                      {pl.isPublic ? "Public" : "Private"} ·{" "}
                      {(pl.videos || []).length} videos
                    </p>
                  </div>
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      checked
                        ? "border-[#9B5CFF] bg-[#9B5CFF] text-white"
                        : "border-[#A6A0B5]/40"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleCreatePlaylist}
          className="flex items-center gap-2 border-t border-[#A78BFA]/15 pt-4"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name (e.g. Watch Later)"
            className="flex-1 rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3 py-2 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/60 focus:border-[#9B5CFF] focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim()}
            className="btn-violet-gradient inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Create
          </button>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  Film,
  Heart,
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  Users,
  Globe,
  Lock,
  X,
} from "lucide-react";
import { libraryApi } from "../api/library.api";
import { videoApi } from "../api/video.api";
import { useToast } from "../context/ToastContext";
import {
  formatDate,
  formatDuration,
  formatViews,
  getErrorMessage,
} from "../utils/format";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";

export default function DashboardPage() {
  const { toast } = useToast();

  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingVideo, setEditingVideo] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, videosRes] = await Promise.all([
        libraryApi.getChannelStats(),
        libraryApi.getChannelVideos({ page: 1, limit: 30 }),
      ]);
      setStats(statsRes.data?.data?.channelStats || null);
      setVideos(videosRes.data?.data?.videos || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load creator dashboard"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleTogglePublish = async (video) => {
    try {
      const res = await videoApi.togglePublishStatus(video._id);
      const updated = res.data.data;
      setVideos((prev) =>
        prev.map((v) =>
          v._id === video._id ? { ...v, isPublished: updated.isPublished } : v
        )
      );
      toast.success(
        updated.isPublished ? "Video published" : "Video set to private"
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm("Delete this video permanently?")) return;
    try {
      await videoApi.deleteVideo(videoId);
      setVideos((prev) => prev.filter((v) => v._id !== videoId));
      setStats((s) =>
        s ? { ...s, totalVideos: Math.max(0, s.totalVideos - 1) } : s
      );
      toast.info("Video deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete video"));
    }
  };

  const openEdit = (video) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDesc(video.description);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingVideo) return;
    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append("title", editTitle.trim());
      formData.append("description", editDesc.trim());
      const res = await videoApi.updateVideo(editingVideo._id, formData);
      const updated = res.data.data;
      setVideos((prev) =>
        prev.map((v) =>
          v._id === editingVideo._id
            ? { ...v, title: updated.title, description: updated.description }
            : v
        )
      );
      setEditingVideo(null);
      toast.success("Video updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update video"));
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading Creator Studio..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <ErrorState message={error} onRetry={loadDashboard} />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Videos",
      value: stats?.totalVideos ?? 0,
      icon: Film,
    },
    {
      label: "Total Views",
      value: formatViews(stats?.totalViews ?? 0),
      icon: Eye,
    },
    {
      label: "Subscribers",
      value: formatViews(stats?.totalSubscribers ?? 0),
      icon: Users,
    },
    {
      label: "Total Likes",
      value: formatViews(stats?.totalLikes ?? 0),
      icon: Heart,
    },
    {
      label: "Comments",
      value: formatViews(stats?.totalComments ?? 0),
      icon: MessageSquare,
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
            Creator Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#A6A0B5]">
            Live channel performance and video management
          </p>
        </div>

        <Link
          to="/upload"
          className="btn-violet-gradient inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25"
        >
          <Plus className="h-4 w-4" />
          Upload Video
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A6A0B5]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[#C084FC]" />
              </div>
              <p className="font-display mt-3 text-2xl font-bold text-[#F5F3FA]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Videos Management */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#F5F3FA]">
          Your Videos ({videos.length})
        </h2>

        {videos.length === 0 ? (
          <EmptyState
            icon={Film}
            title="No videos uploaded yet"
            description="Upload your first video to start building your channel."
            action={
              <Link
                to="/upload"
                className="btn-violet-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              >
                Upload Video
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#A78BFA]/15 bg-[#171521]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#A78BFA]/15 bg-[#111019] text-xs font-semibold text-[#A6A0B5] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Video</th>
                  <th className="px-4 py-3.5">Visibility</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Views</th>
                  <th className="px-4 py-3.5">Likes</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A78BFA]/10">
                {videos.map((v) => (
                  <tr
                    key={v._id}
                    className="transition hover:bg-[#201B2B]/60"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to={`/watch/${v._id}`}
                        className="flex items-center gap-3"
                      >
                        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-[#111019]">
                          <img
                            src={v.thumbnail}
                            alt={v.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 text-[10px] font-semibold text-white">
                            {formatDuration(v.duration)}
                          </span>
                        </div>
                        <span className="line-clamp-2 max-w-xs font-medium text-[#F5F3FA] hover:text-[#C084FC]">
                          {v.title}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(v)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          v.isPublished
                            ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                        }`}
                      >
                        {v.isPublished ? (
                          <>
                            <Globe className="h-3 w-3" /> Published
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Private
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#A6A0B5]">
                      {formatDate(v.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#F5F3FA]">
                      {formatViews(v.views)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#F5F3FA]">
                      {formatViews(v.likesCount ?? 0)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg p-2 text-[#A6A0B5] transition hover:bg-[#201B2B] hover:text-[#C084FC]"
                          aria-label="Edit video"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v._id)}
                          className="rounded-lg p-2 text-[#A6A0B5] transition hover:bg-rose-500/15 hover:text-rose-400"
                          aria-label="Delete video"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-[#A78BFA]/20 bg-[#171521] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#A78BFA]/15 pb-3">
              <h3 className="font-display text-lg font-bold text-[#F5F3FA]">
                Edit Video Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="rounded-lg p-1 text-[#A6A0B5] hover:bg-[#201B2B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
                Title
              </label>
              <input
                type="text"
                maxLength={150}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
                Description
              </label>
              <textarea
                rows={4}
                maxLength={5000}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="rounded-xl px-4 py-2 text-sm text-[#A6A0B5] hover:bg-[#201B2B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit || !editTitle.trim() || !editDesc.trim()}
                className="btn-violet-gradient rounded-xl px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { Flame } from "lucide-react";
import { videoApi } from "../api/video.api";
import { getErrorMessage } from "../utils/format";
import VideoGrid from "../components/video/VideoGrid";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import ErrorState from "../components/ui/ErrorState";

export default function TrendingPage() {
  const [videos, setVideos] = useState([]);
  const [days, setDays] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playlistVideo, setPlaylistVideo] = useState(null);

  const loadTrending = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await videoApi.getTrendingVideos({
        page: 1,
        limit: 20,
        ...(days ? { days } : {}),
      });
      setVideos(res.data?.data?.videos || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load trending videos"));
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadTrending();
  }, [loadTrending]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#A78BFA]/15 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9B5CFF]/15 text-[#C084FC]">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
              Trending
            </h1>
            <p className="text-xs text-[#A6A0B5]">
              Ranked by views, likes, comments, and freshness
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "All time", value: "" },
            { label: "This week", value: "7" },
            { label: "Today", value: "1" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setDays(opt.value)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                days === opt.value
                  ? "btn-violet-gradient text-white"
                  : "border border-[#A78BFA]/15 bg-[#171521] text-[#A6A0B5] hover:text-[#F5F3FA]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadTrending} />
      ) : (
        <VideoGrid
          videos={videos}
          loading={loading}
          emptyTitle="No trending videos found"
          onSaveToPlaylist={setPlaylistVideo}
        />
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

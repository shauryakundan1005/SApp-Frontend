import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Compass, SlidersHorizontal } from "lucide-react";
import { videoApi } from "../api/video.api";
import { getErrorMessage } from "../utils/format";
import VideoGrid from "../components/video/VideoGrid";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import ErrorState from "../components/ui/ErrorState";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [sortBy, setSortBy] = useState("createdAt");
  const [sortType, setSortType] = useState("desc");
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [playlistVideo, setPlaylistVideo] = useState(null);

  const fetchResults = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");

      try {
        const res = await videoApi.getAllVideos({
          page: pageNum,
          limit: 12,
          query: query || undefined,
          sortBy,
          sortType,
        });
        const data = res.data?.data;
        setVideos((prev) =>
          append ? [...prev, ...(data?.videos || [])] : data?.videos || []
        );
        setPage(pageNum);
        setHasNextPage(Boolean(data?.pagination?.hasNextPage));
      } catch (err) {
        setError(getErrorMessage(err, "Failed to search videos"));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [query, sortBy, sortType]
  );

  useEffect(() => {
    fetchResults(1, false);
  }, [fetchResults]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#A78BFA]/15 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <Compass className="h-6 w-6 text-[#C084FC]" />
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F5F3FA]">
              {query ? `Results for "${query}"` : "Explore Videos"}
            </h1>
            <p className="text-xs text-[#A6A0B5]">
              {loading ? "Searching..." : `${videos.length} videos loaded`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#A6A0B5]" />
          <select
            value={`${sortBy}:${sortType}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(":");
              setSortBy(field);
              setSortType(dir);
            }}
            className="rounded-xl border border-[#A78BFA]/20 bg-[#171521] px-3 py-2 text-xs font-medium text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
          >
            <option value="createdAt:desc">Newest first</option>
            <option value="views:desc">Most viewed</option>
            <option value="duration:desc">Longest duration</option>
            <option value="duration:asc">Shortest duration</option>
            <option value="title:asc">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => fetchResults(1, false)} />
      ) : (
        <>
          <VideoGrid
            videos={videos}
            loading={loading}
            emptyTitle="No matching videos"
            emptyDescription={
              query
                ? `We couldn't find any videos matching "${query}".`
                : "No published videos available yet."
            }
            onSaveToPlaylist={setPlaylistVideo}
          />
          {hasNextPage && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => fetchResults(page + 1, true)}
                disabled={loadingMore}
                className="rounded-xl border border-[#A78BFA]/20 bg-[#171521] px-6 py-2.5 text-sm font-semibold text-[#F5F3FA] transition hover:border-[#9B5CFF] hover:bg-[#201B2B]"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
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

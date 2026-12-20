import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
  Sparkles,
  Zap,
  Clock,
} from "lucide-react";
import { videoApi } from "../api/video.api";
import { useAuth } from "../context/AuthContext";
import { formatViews, getErrorMessage } from "../utils/format";
import CategoryChips from "../components/video/CategoryChips";
import VideoGrid from "../components/video/VideoGrid";
import ShortsCard from "../components/video/ShortsCard";
import SaveToPlaylistModal from "../components/video/SaveToPlaylistModal";
import ErrorState from "../components/ui/ErrorState";

const sectionReveal = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
};

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [recommendedVideos, setRecommendedVideos] = useState([]);
  const [latestVideos, setLatestVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [latestPage, setLatestPage] = useState(1);
  const [hasMoreLatest, setHasMoreLatest] = useState(false);

  const [featuredIndex, setFeaturedIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [playlistVideo, setPlaylistVideo] = useState(null);

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [trendRes, recRes, latestRes] = await Promise.all([
        videoApi.getTrendingVideos({ page: 1, limit: 4 }),
        videoApi.getAllVideos({
          page: 1,
          limit: 8,
          sortBy: "views",
          sortType: "desc",
        }),
        videoApi.getAllVideos({
          page: 1,
          limit: 8,
          sortBy: "createdAt",
          sortType: "desc",
        }),
      ]);

      setTrendingVideos(trendRes.data?.data?.videos || []);
      setRecommendedVideos(recRes.data?.data?.videos || []);
      const latestData = latestRes.data?.data;
      setLatestVideos(latestData?.videos || []);
      setLatestPage(1);
      setHasMoreLatest(Boolean(latestData?.pagination?.hasNextPage));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load videos from server."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleCategorySelect = async (category) => {
    setSelectedCategory(category);
    if (category === "All") return;

    setFilterLoading(true);
    try {
      if (category === "Trending") {
        const res = await videoApi.getTrendingVideos({ page: 1, limit: 12 });
        setFilteredVideos(res.data?.data?.videos || []);
      } else {
        const res = await videoApi.getAllVideos({
          page: 1,
          limit: 12,
          query: category,
        });
        setFilteredVideos(res.data?.data?.videos || []);
      }
    } catch {
      setFilteredVideos([]);
    } finally {
      setFilterLoading(false);
    }
  };

  const handleLoadMoreLatest = async () => {
    const nextPage = latestPage + 1;
    setLoadingMore(true);
    try {
      const res = await videoApi.getAllVideos({
        page: nextPage,
        limit: 8,
        sortBy: "createdAt",
        sortType: "desc",
      });
      const data = res.data?.data;
      setLatestVideos((prev) => [...prev, ...(data?.videos || [])]);
      setLatestPage(nextPage);
      setHasMoreLatest(Boolean(data?.pagination?.hasNextPage));
    } finally {
      setLoadingMore(false);
    }
  };

  const featuredPool =
    trendingVideos.length > 0
      ? trendingVideos
      : recommendedVideos.slice(0, 4);
  const featuredVideo =
    featuredPool[featuredIndex % Math.max(1, featuredPool.length)];

  const shortsCandidates = [...latestVideos, ...recommendedVideos].filter(
    (v, idx, arr) =>
      v.duration > 0 &&
      v.duration <= 60 &&
      arr.findIndex((item) => item._id === v._id) === idx
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 pb-10">
      {/* Cinematic Featured Hero Banner */}
      <section className="relative min-h-[290px] overflow-hidden rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[#101014] shadow-2xl sm:min-h-[340px]">
        {/* Animated Background Image */}
        <AnimatePresence mode="wait">
          {featuredVideo?.thumbnail && (
            <motion.img
              key={featuredVideo._id}
              src={featuredVideo.thumbnail}
              alt={featuredVideo.title}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 0.55, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </AnimatePresence>

        {/* Dark Readability & Subtle Violet Lighting Overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050505] via-[#08080B]/80 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-[#9147FF]/20 blur-[110px]" />

        <div className="relative flex h-full min-h-[290px] flex-col justify-between p-6 sm:min-h-[340px] sm:p-8 lg:p-10">
          {/* Animated Text & CTAs */}
          <AnimatePresence mode="wait">
            <motion.div
              key={featuredVideo?._id || "hero-default"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl space-y-3.5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#8B5CF6]/30 bg-[#5B21B6]/70 px-2.5 py-1 text-xs font-semibold text-[#E9D5FF] backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5" />
                {featuredVideo ? "Featured Stream" : "Watch. Create. Share."}
              </span>

              <h1 className="font-display line-clamp-2 text-2xl font-bold tracking-tight text-[#F5F5F7] sm:text-4xl">
                {featuredVideo ? featuredVideo.title : "Watch. Create. Share."}
              </h1>

              {featuredVideo ? (
                <div className="flex items-center gap-2.5 text-sm text-[#F5F5F7]/90">
                  <img
                    src={featuredVideo.owner?.avatar}
                    alt={featuredVideo.owner?.fullName}
                    className="h-7 w-7 rounded-full border border-[rgba(255,255,255,0.2)] object-cover"
                  />
                  <span className="font-medium">
                    {featuredVideo.owner?.fullName}
                  </span>
                  <span className="text-[#71717A]">·</span>
                  <span className="text-xs text-[#A1A1AA]">
                    {formatViews(featuredVideo.views)} views
                  </span>
                </div>
              ) : (
                <p className="text-sm text-[#A1A1AA]">
                  Discover creator stories, short-form clips, and curated
                  playlists in a pure dark streaming space.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {featuredVideo ? (
                  <Link
                    to={`/watch/${featuredVideo._id}`}
                    className="btn-violet-gradient inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-black/30"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    Watch
                  </Link>
                ) : (
                  <a
                    href="#feed"
                    className="btn-violet-gradient inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-black/30"
                  >
                    Explore Videos
                  </a>
                )}

                {!isAuthenticated || !user ? (
                  <Link
                    to="/register"
                    className="rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#101014]/85 px-5 py-2.5 text-sm font-semibold text-[#F5F5F7] backdrop-blur-md transition hover:border-[#8B5CF6]/50 hover:bg-[#15151B]"
                  >
                    Create Channel
                  </Link>
                ) : (
                  <Link
                    to="/upload"
                    className="rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#101014]/85 px-5 py-2.5 text-sm font-semibold text-[#F5F5F7] backdrop-blur-md transition hover:border-[#8B5CF6]/50 hover:bg-[#15151B]"
                  >
                    Upload Video
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom-Right Thumbnail Carousel */}
          {featuredPool.length > 1 && (
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  setFeaturedIndex((i) =>
                    i === 0 ? featuredPool.length - 1 : i - 1
                  )
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/30 bg-[#5B21B6]/90 text-white shadow-lg transition hover:bg-[#6D28D9] active:scale-95"
                aria-label="Previous featured video"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                {featuredPool.map((item, idx) => {
                  const active = idx === featuredIndex % featuredPool.length;
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setFeaturedIndex(idx)}
                      className={`relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 sm:w-24 ${
                        active
                          ? "scale-105 border-[#8B5CF6] ring-2 ring-[#6D28D9]/40"
                          : "border-white/15 opacity-65 hover:opacity-100"
                      }`}
                      title={item.title}
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setFeaturedIndex((i) => (i + 1) % featuredPool.length)
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/30 bg-[#5B21B6]/90 text-white shadow-lg transition hover:bg-[#6D28D9] active:scale-95"
                aria-label="Next featured video"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Category Chips */}
      <div id="feed" className="py-1">
        <CategoryChips
          selected={selectedCategory}
          onSelect={handleCategorySelect}
        />
      </div>

      {error ? (
        <ErrorState
          title="Could not connect to SApp server"
          message={error}
          onRetry={loadHomeData}
        />
      ) : selectedCategory !== "All" ? (
        <motion.section {...sectionReveal} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#F5F5F7]">
              {selectedCategory} Videos
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-medium text-[#C084FC] hover:underline"
            >
              Reset filter
            </button>
          </div>
          <VideoGrid
            videos={filteredVideos}
            loading={filterLoading}
            emptyTitle={`No ${selectedCategory} videos yet`}
            emptyDescription="Try another category or upload the first video in this topic."
            onSaveToPlaylist={setPlaylistVideo}
          />
        </motion.section>
      ) : (
        <>
          {/* Trending Section */}
          <motion.section {...sectionReveal} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Flame className="h-5 w-5 text-[#C084FC]" />
                <h2 className="font-display text-xl font-bold text-[#F5F5F7]">
                  Trending Now
                </h2>
              </div>
              <Link
                to="/trending"
                className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#101014] px-3.5 py-1.5 text-xs font-semibold text-[#F5F5F7] transition hover:border-[#9147FF]/60 hover:bg-[#15151B] hover:text-[#C084FC]"
              >
                Popular
              </Link>
            </div>
            <VideoGrid
              videos={trendingVideos}
              loading={loading}
              emptyTitle="No trending videos yet"
              onSaveToPlaylist={setPlaylistVideo}
            />
          </motion.section>

          {/* Shorts Carousel */}
          {(loading || shortsCandidates.length > 0) && (
            <motion.section {...sectionReveal} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Zap className="h-5 w-5 text-[#C084FC]" />
                  <h2 className="font-display text-xl font-bold text-[#F5F5F7]">
                    Shorts
                  </h2>
                </div>
                <Link
                  to="/shorts"
                  className="text-xs font-semibold text-[#C084FC] transition hover:text-[#9147FF]"
                >
                  Open Shorts player
                </Link>
              </div>
              <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                {shortsCandidates.map((video) => (
                  <ShortsCard key={video._id} video={video} />
                ))}
              </div>
            </motion.section>
          )}

          {/* Recommended Section */}
          <motion.section {...sectionReveal} className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-[#C084FC]" />
              <h2 className="font-display text-xl font-bold text-[#F5F5F7]">
                Recommended
              </h2>
            </div>
            <VideoGrid
              videos={recommendedVideos}
              loading={loading}
              emptyTitle="No recommended videos yet"
              onSaveToPlaylist={setPlaylistVideo}
            />
          </motion.section>

          {/* Latest Uploads */}
          <motion.section {...sectionReveal} className="space-y-5">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-[#C084FC]" />
              <h2 className="font-display text-xl font-bold text-[#F5F5F7]">
                Recent Uploads
              </h2>
            </div>
            <VideoGrid
              videos={latestVideos}
              loading={loading}
              emptyTitle="No uploads yet"
              emptyDescription="Be the first creator to upload a video!"
              onSaveToPlaylist={setPlaylistVideo}
            />
            {hasMoreLatest && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleLoadMoreLatest}
                  disabled={loadingMore}
                  className="rounded-lg border border-[rgba(255,255,255,0.1)] bg-[#101014] px-6 py-2.5 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#8B5CF6]/50 hover:bg-[#15151B] active:scale-[0.98] disabled:opacity-60"
                >
                  {loadingMore ? "Loading..." : "Load more videos"}
                </button>
              </div>
            )}
          </motion.section>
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

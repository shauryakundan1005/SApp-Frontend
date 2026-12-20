import { motion } from "framer-motion";
import VideoCard from "./VideoCard";
import SkeletonLoader from "../ui/SkeletonLoader";
import EmptyState from "../ui/EmptyState";

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
    },
  },
};

export default function VideoGrid({
  videos = [],
  loading = false,
  emptyTitle = "No videos found",
  emptyDescription = "Try a different search or check back later.",
  onSaveToPlaylist,
}) {
  if (loading) {
    return <SkeletonLoader count={8} variant="grid" />;
  }

  if (!videos.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <motion.div
      variants={gridVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {videos.map((video) => (
        <VideoCard
          key={video._id}
          video={video}
          onSaveToPlaylist={onSaveToPlaylist}
        />
      ))}
    </motion.div>
  );
}

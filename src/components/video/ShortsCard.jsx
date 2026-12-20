import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { formatViews } from "../../utils/format";

export default function ShortsCard({ video }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.015 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="group w-44 shrink-0 sm:w-48"
    >
      <Link
        to={`/shorts?v=${video._id}`}
        className="relative block aspect-[9/16] overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#101014] transition-colors group-hover:border-[#9147FF]/45"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-transparent to-transparent" />

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full bg-[#050505]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#C084FC] backdrop-blur-sm">
          <Zap className="h-3 w-3 fill-[#C084FC]" />
          Short
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-[#F5F5F7] transition-colors group-hover:text-[#C084FC]">
            {video.title}
          </h3>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            {formatViews(video.views)} views
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

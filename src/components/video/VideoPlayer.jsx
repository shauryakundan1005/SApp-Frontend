import { useRef } from "react";

export default function VideoPlayer({
  src,
  poster,
  title,
  autoPlay = false,
  onFirstPlay,
}) {
  const trackedRef = useRef(false);

  const handlePlay = () => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      onFirstPlay?.();
    }
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#A78BFA]/20 bg-black shadow-2xl shadow-[#7C3AED]/10">
      <video
        key={src}
        src={src}
        poster={poster}
        controls
        playsInline
        autoPlay={autoPlay}
        preload="metadata"
        onPlay={handlePlay}
        aria-label={title || "Video player"}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

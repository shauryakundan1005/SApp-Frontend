import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ThumbsUp } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { interactionApi } from "../../api/interaction.api";
import { getErrorMessage } from "../../utils/format";

export default function LikeButton({
  targetType = "video", // "video" | "comment"
  targetId,
  initialLiked = false,
  initialCount = 0,
  size = "md",
}) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    if (!isAuthenticated) {
      toast.info("Sign in to like");
      navigate("/login");
      return;
    }

    setBusy(true);
    try {
      if (liked) {
        if (targetType === "video") {
          await interactionApi.unlikeVideo(targetId);
        } else {
          await interactionApi.unlikeComment(targetId);
        }
        setLiked(false);
        setCount((c) => Math.max(0, c - 1));
      } else {
        if (targetType === "video") {
          await interactionApi.likeVideo(targetId);
        } else {
          await interactionApi.likeComment(targetId);
        }
        setLiked(true);
        setCount((c) => c + 1);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update like"));
    } finally {
      setBusy(false);
    }
  };

  if (size === "sm") {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition ${
          liked
            ? "bg-[#9B5CFF]/20 text-[#C084FC]"
            : "text-[#A6A0B5] hover:bg-[#201B2B] hover:text-[#F5F3FA]"
        }`}
      >
        <ThumbsUp className={`h-3.5 w-3.5 ${liked ? "fill-[#C084FC]" : ""}`} />
        <span>{count}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition ${
        liked
          ? "border-[#8B5CF6]/45 bg-[#5B21B6]/30 text-[#DDD6FE]"
          : "border-[rgba(255,255,255,0.1)] bg-[#101014] text-[#F5F5F7] hover:border-[#8B5CF6]/40 hover:bg-[#15151B]"
      }`}
    >
      <ThumbsUp className={`h-4 w-4 ${liked ? "fill-[#C084FC]" : ""}`} />
      <span>{count}</span>
    </button>
  );
}

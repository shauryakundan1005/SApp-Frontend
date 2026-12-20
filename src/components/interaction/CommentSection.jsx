import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { interactionApi } from "../../api/interaction.api";
import { getErrorMessage } from "../../utils/format";
import CommentCard from "./CommentCard";
import LoadingSpinner from "../ui/LoadingSpinner";

export default function CommentSection({ videoId }) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [comments, setComments] = useState([]);
  const [totalDocs, setTotalDocs] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [sortBy, setSortBy] = useState("createdAt");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      try {
        const res = await interactionApi.getVideoComments(videoId, {
          page: pageNum,
          limit: 10,
          sortBy,
          sortType: "desc",
        });
        const data = res.data?.data;
        setComments((prev) =>
          append ? [...prev, ...(data?.comments || [])] : data?.comments || []
        );
        setTotalDocs(data?.pagination?.totalDocs || 0);
        setPage(pageNum);
        setHasNextPage(Boolean(data?.pagination?.hasNextPage));
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to load comments"));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [videoId, sortBy, toast]
  );

  useEffect(() => {
    fetchComments(1, false);
  }, [fetchComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const res = await interactionApi.addComment(videoId, trimmed);
      const created = {
        ...res.data.data,
        likesCount: 0,
        isLiked: false,
      };
      setComments((prev) => [created, ...prev]);
      setTotalDocs((c) => c + 1);
      setContent("");
      toast.success("Comment posted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to post comment"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = async (commentId, newContent) => {
    try {
      await interactionApi.updateComment(commentId, newContent);
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId ? { ...c, content: newContent } : c
        )
      );
      toast.success("Comment updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update comment"));
      throw err;
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await interactionApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      setTotalDocs((c) => Math.max(0, c - 1));
      toast.info("Comment deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete comment"));
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#C084FC]" />
          <h2 className="font-display text-lg font-bold text-[#F5F3FA]">
            {totalDocs} {totalDocs === 1 ? "Comment" : "Comments"}
          </h2>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-[#A78BFA]/20 bg-[#171521] px-3 py-1.5 text-xs font-medium text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
        >
          <option value="createdAt">Newest first</option>
          <option value="likesCount">Top comments</option>
        </select>
      </div>

      {/* Add Comment */}
      {isAuthenticated && user ? (
        <form onSubmit={handleAddComment} className="flex items-start gap-3">
          <img
            src={user.avatar}
            alt={user.fullName}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
          <div className="flex-1 space-y-2">
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add a comment..."
              maxLength={2000}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-3.5 py-2.5 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/60 focus:border-[#9B5CFF] focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="btn-violet-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Posting..." : "Comment"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-[#A78BFA]/15 bg-[#171521] px-4 py-3 text-sm text-[#A6A0B5]">
          <Link to="/login" className="font-semibold text-[#C084FC] hover:underline">
            Sign in
          </Link>{" "}
          to join the conversation.
        </div>
      )}

      {/* List */}
      {loading ? (
        <LoadingSpinner size="md" label="Loading comments..." />
      ) : comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#A6A0B5]">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentCard
              key={comment._id}
              comment={comment}
              onUpdate={handleUpdateComment}
              onDelete={handleDeleteComment}
            />
          ))}
          {hasNextPage && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => fetchComments(page + 1, true)}
                disabled={loadingMore}
                className="rounded-xl border border-[#A78BFA]/20 bg-[#171521] px-4 py-2 text-xs font-semibold text-[#F5F3FA] hover:bg-[#201B2B]"
              >
                {loadingMore ? "Loading..." : "Load more comments"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

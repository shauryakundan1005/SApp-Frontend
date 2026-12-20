import { useState } from "react";
import { Link } from "react-router-dom";
import { Edit2, Trash2, Check, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { formatTimeAgo } from "../../utils/format";
import LikeButton from "./LikeButton";

export default function CommentCard({ comment, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [saving, setSaving] = useState(false);

  const isOwner = user?._id === comment.owner?._id;

  const handleSave = async () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await onUpdate(comment._id, trimmed);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex gap-3.5 rounded-2xl border border-[#A78BFA]/10 bg-[#171521]/70 p-4">
      <Link
        to={comment.owner?.username ? `/channel/${comment.owner.username}` : "#"}
        className="shrink-0"
      >
        <img
          src={comment.owner?.avatar}
          alt={comment.owner?.fullName || "User"}
          className="h-9 w-9 rounded-full object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              to={
                comment.owner?.username
                  ? `/channel/${comment.owner.username}`
                  : "#"
              }
              className="text-xs font-semibold text-[#F5F3FA] hover:text-[#C084FC]"
            >
              @{comment.owner?.username || "user"}
            </Link>
            <span className="text-xs text-[#A6A0B5]">
              {formatTimeAgo(comment.createdAt)}
            </span>
          </div>

          {isOwner && !editing && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDraft(comment.content);
                  setEditing(true);
                }}
                className="rounded-lg p-1.5 text-[#A6A0B5] transition hover:bg-[#201B2B] hover:text-[#F5F3FA]"
                aria-label="Edit comment"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(comment._id)}
                className="rounded-lg p-1.5 text-[#A6A0B5] transition hover:bg-rose-500/15 hover:text-rose-400"
                aria-label="Delete comment"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="mt-2 space-y-2">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full rounded-xl border border-[#A78BFA]/25 bg-[#111019] p-2.5 text-sm text-[#F5F3FA] focus:border-[#9B5CFF] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[#A6A0B5] hover:bg-[#201B2B]"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
              <button
                type="button"
                disabled={saving || !draft.trim()}
                onClick={handleSave}
                className="inline-flex items-center gap-1 rounded-lg bg-[#9B5CFF] px-3 py-1 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#F5F3FA]/90">
            {comment.content}
          </p>
        )}

        <div className="mt-2.5">
          <LikeButton
            targetType="comment"
            targetId={comment._id}
            initialLiked={Boolean(comment.isLiked)}
            initialCount={comment.likesCount || 0}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}

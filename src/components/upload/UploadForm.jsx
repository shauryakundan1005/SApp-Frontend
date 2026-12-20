import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, Image as ImageIcon, Film, CheckCircle2 } from "lucide-react";
import { videoApi } from "../../api/video.api";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/format";

export default function UploadForm() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [dragActive, setDragActive] = useState(false);

  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleVideoPick = (file) => {
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      setError("Video file must be 100 MB or smaller.");
      return;
    }
    setError("");
    setVideoFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, "").slice(0, 150));
    }
  };

  const handleThumbnailPick = (file) => {
    if (!file) return;
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("video/")) {
      handleVideoPick(file);
    } else {
      setError("Please drop a valid video file (mp4, webm, mov, mkv).");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!videoFile) {
      setError("Please select a video file to upload.");
      return;
    }
    if (!thumbnailFile) {
      setError("Please select a thumbnail image.");
      return;
    }
    if (!title.trim()) {
      setError("Video title is required.");
      return;
    }
    if (!description.trim()) {
      setError("Video description is required.");
      return;
    }

    const formData = new FormData();
    formData.append("videoFile", videoFile);
    formData.append("thumbnail", thumbnailFile);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("isPublished", String(isPublished));

    setUploading(true);
    setProgress(0);
    try {
      const res = await videoApi.publishVideo(formData, (evt) => {
        if (evt.total) {
          setProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      const created = res.data?.data;
      toast.success("Video uploaded successfully!");
      navigate(created?._id ? `/watch/${created._id}` : "/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Upload failed. Please try again."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Drag & Drop Video Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragActive
            ? "border-[#C084FC] bg-[#9B5CFF]/10"
            : "border-[#A78BFA]/25 bg-[#111019] hover:border-[#9B5CFF]/60"
        }`}
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#201B2B] text-[#C084FC]">
          {videoFile ? (
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          ) : (
            <UploadCloud className="h-7 w-7" />
          )}
        </div>
        {videoFile ? (
          <>
            <p className="font-semibold text-[#F5F3FA]">{videoFile.name}</p>
            <p className="mt-1 text-xs text-[#A6A0B5]">
              {(videoFile.size / (1024 * 1024)).toFixed(2)} MB · Click to replace
            </p>
          </>
        ) : (
          <>
            <p className="font-semibold text-[#F5F3FA]">
              Drag and drop your video file here
            </p>
            <p className="mt-1 text-xs text-[#A6A0B5]">
              MP4, WebM, MOV, or MKV · Max 100 MB
            </p>
          </>
        )}
        <input
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
          onChange={(e) => handleVideoPick(e.target.files?.[0])}
          disabled={uploading}
          className="hidden"
        />
      </label>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Details */}
        <div className="space-y-4 lg:col-span-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Title (max 150 characters)
            </label>
            <input
              type="text"
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your video a compelling title"
              disabled={uploading}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-4 py-2.5 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
              Description
            </label>
            <textarea
              rows={5}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers what your video is about..."
              disabled={uploading}
              className="w-full rounded-xl border border-[#A78BFA]/20 bg-[#111019] px-4 py-2.5 text-sm text-[#F5F3FA] placeholder-[#A6A0B5]/50 focus:border-[#9B5CFF] focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#A78BFA]/15 bg-[#111019] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#F5F3FA]">
                Publish immediately
              </p>
              <p className="text-xs text-[#A6A0B5]">
                Uncheck to save as private draft
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              disabled={uploading}
              className="h-4 w-4 accent-[#9B5CFF]"
            />
          </label>
        </div>

        {/* Thumbnail */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#A6A0B5]">
            Thumbnail (16:9 recommended)
          </label>
          <label className="group relative flex aspect-video cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#A78BFA]/20 bg-[#111019] transition hover:border-[#9B5CFF]">
            {thumbnailPreview ? (
              <img
                src={thumbnailPreview}
                alt="Thumbnail preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 p-4 text-center text-[#A6A0B5] group-hover:text-[#C084FC]">
                <ImageIcon className="h-7 w-7" />
                <span className="text-xs font-medium">
                  Upload JPEG, PNG, or WebP
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleThumbnailPick(e.target.files?.[0])}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Progress bar */}
      {uploading && (
        <div className="space-y-2 rounded-xl border border-[#9B5CFF]/30 bg-[#111019] p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#C084FC]">
              {progress < 100
                ? "Uploading to server..."
                : "Processing media on Cloudinary..."}
            </span>
            <span className="text-[#F5F3FA]">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#201B2B]">
            <div
              className="btn-violet-gradient h-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={uploading}
          className="btn-violet-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:opacity-95 disabled:opacity-60"
        >
          <Film className="h-4 w-4" />
          {uploading ? "Uploading..." : "Publish Video"}
        </button>
      </div>
    </form>
  );
}

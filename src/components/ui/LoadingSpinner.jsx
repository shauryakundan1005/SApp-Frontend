export default function LoadingSpinner({ size = "md", label = "" }) {
  const sizeClasses = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-2",
    lg: "h-12 w-12 border-[3px]",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-[#9B5CFF]/25 border-t-[#9B5CFF]`}
        role="status"
        aria-label={label || "Loading"}
      />
      {label && <p className="text-sm text-[#A6A0B5]">{label}</p>}
    </div>
  );
}

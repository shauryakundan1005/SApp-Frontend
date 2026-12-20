import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorState({
  title = "Unable to load content",
  message = "Something went wrong while fetching data.",
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-[#101014]/90 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#F5F5F7]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#A1A1AA]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#15151B] px-4 py-2 text-sm font-medium text-[#F5F5F7] transition hover:bg-[#9147FF]/20 hover:text-[#C084FC]"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  );
}

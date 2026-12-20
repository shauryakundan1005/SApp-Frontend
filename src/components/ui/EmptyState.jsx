import { Film } from "lucide-react";

export default function EmptyState({
  icon: Icon = Film,
  title = "Nothing here yet",
  description = "Check back later or explore other content.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#101014]/80 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#15151B] text-[#9147FF] shadow-lg shadow-black/40">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-[#F5F5F7]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#A1A1AA]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

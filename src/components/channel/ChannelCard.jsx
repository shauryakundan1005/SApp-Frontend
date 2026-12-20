import { Link } from "react-router-dom";
import { Users } from "lucide-react";

export default function ChannelCard({ channel }) {
  return (
    <Link
      to={`/channel/${channel.username}`}
      className="group flex items-center gap-4 rounded-2xl border border-[#A78BFA]/15 bg-[#171521] p-4 transition hover:border-[#9B5CFF]/45 hover:bg-[#201B2B]"
    >
      <img
        src={channel.avatar}
        alt={channel.fullName}
        className="h-14 w-14 shrink-0 rounded-full border border-[#A78BFA]/25 object-cover"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display text-base font-semibold text-[#F5F3FA] transition group-hover:text-[#C084FC]">
          {channel.fullName}
        </h3>
        <p className="truncate text-xs text-[#A6A0B5]">@{channel.username}</p>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full bg-[#201B2B] px-3 py-1 text-xs font-medium text-[#C084FC]">
        <Users className="h-3.5 w-3.5" />
        Visit
      </span>
    </Link>
  );
}

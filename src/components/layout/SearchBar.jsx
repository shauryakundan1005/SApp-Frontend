import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";

export default function SearchBar({ className = "" }) {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex w-full max-w-lg items-center ${className}`}
      role="search"
    >
      <div className="group relative flex w-full items-center rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#101014] px-3.5 py-1.5 transition-all duration-200 focus-within:border-[#9147FF]/60 focus-within:bg-[#15151B] focus-within:shadow-[0_0_0_3px_rgba(145,71,255,0.12)]">
        <Search className="mr-2.5 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-focus-within:text-[#C084FC]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search everything"
          className="w-full bg-transparent py-1 text-sm text-[#F5F5F7] placeholder-[#71717A] focus:outline-none"
          aria-label="Search everything"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="ml-1 rounded-full p-1 text-[#A1A1AA] transition hover:bg-white/10 hover:text-[#F5F5F7]"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}

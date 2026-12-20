import { motion } from "framer-motion";

const DEFAULT_CATEGORIES = [
  "All",
  "Trending",
  "Music",
  "Gaming",
  "Technology",
  "Design",
  "Coding",
  "Education",
  "Vlogs",
];

export default function CategoryChips({
  categories = DEFAULT_CATEGORIES,
  selected = "All",
  onSelect,
}) {
  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
      {categories.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect?.(cat)}
            className={`relative shrink-0 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
              active
                ? "text-[#F5F5F7]"
                : "border border-[rgba(255,255,255,0.08)] bg-[#101014] text-[#A1A1AA] hover:border-[rgba(255,255,255,0.16)] hover:bg-[#15151B] hover:text-[#F5F5F7]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="categoryActivePill"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg border border-[#8B5CF6]/30 bg-gradient-to-r from-[#5B21B6]/90 to-[#6D28D9]/90 shadow-sm"
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        );
      })}
    </div>
  );
}

import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl font-extrabold text-[#9B5CFF]">404</p>
      <h1 className="font-display mt-3 text-2xl font-bold text-[#F5F3FA]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#A6A0B5]">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        to="/"
        className="btn-violet-gradient mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}

import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#101828] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="text-[120px] font-black text-[#E7000B] leading-none select-none">
          404
        </div>
        <h1 className="text-3xl font-bold text-white mt-4 mb-3">
          Page Not Found
        </h1>
        <p className="text-gray-400 mb-10 text-base leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="bg-[#E7000B] hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg transition-colors inline-block"
          >
            Back to Home
          </Link>
          <Link
            href="/courses"
            className="border border-white/20 hover:border-white/40 text-white font-semibold px-8 py-3 rounded-lg transition-colors inline-block"
          >
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { MTRSNavbar } from "@/components/layout/MTRSNavbar";
import {
  useGetCourse, getGetCourseQueryKey,
  useCreateEnrollment
} from "@workspace/api-client-react";
import { PlayCircle, Clock, Star, Trophy, Users, CheckCircle2, Lock, ArrowLeft, BookOpen, Award, LogIn, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useUserAuth } from "@/lib/user-auth";
import { CourseChat } from "@/components/CourseChat";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

const TEAM_LOGO = "https://i.postimg.cc/VNpT3gbG/logo_of_team.jpg";

const LEVEL_MAP: Record<string, { label: string; color: string; bg: string }> = {
  beginner:     { label: "Beginner",     color: "text-green-400",  bg: "bg-green-500/20 border-green-500/40" },
  intermediate: { label: "Intermediate", color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/40" },
  advanced:     { label: "Advanced",     color: "text-red-400",    bg: "bg-red-500/20 border-red-500/40" },
  all:          { label: "All Levels",   color: "text-blue-400",   bg: "bg-blue-500/20 border-blue-500/40" },
};

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id || "0", 10);
  const { data: course, isLoading } = useGetCourse(courseId, {
    query: { enabled: !!courseId, queryKey: getGetCourseQueryKey(courseId) }
  });
  const createEnrollment = useCreateEnrollment();
  const [enrolling, setEnrolling] = useState(false);
  const { user } = useUserAuth();
  const [, navigate] = useLocation();
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    if (!user || !courseId) return;
    fetch(`${BASE}/api/enrollments?courseId=${courseId}`, { credentials: "include" })
      .then(r => r.json())
      .then((data: any[]) => {
        setIsEnrolled(data.some((e: any) => e.courseId === courseId));
      })
      .catch(() => {});
  }, [user, courseId]);

  const handleEnroll = async () => {
    if (!user) { navigate("/login"); return; }
    if (!course) return;
    setEnrolling(true);
    try {
      await createEnrollment.mutateAsync({
        data: {
          courseId: course.id,
          studentName: "Guest User",
          studentEmail: "guest@example.com",
          amountPaid: course.discountPrice ?? course.price
        }
      });
      setIsEnrolled(true);
      toast.success("Enrolled successfully!", { description: `Welcome to ${course.title}!` });
    } catch {
      toast.error("Failed to enroll. Please try again.");
    } finally {
      setEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <MTRSNavbar />
        <div className="max-w-6xl mx-auto px-4 pt-28 pb-16">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-800 rounded-lg w-32" />
            <div className="grid lg:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="h-4 bg-gray-800 rounded w-24" />
                <div className="h-12 bg-gray-800 rounded-xl w-3/4" />
                <div className="h-4 bg-gray-800 rounded w-full" />
                <div className="h-4 bg-gray-800 rounded w-2/3" />
              </div>
              <div className="aspect-video bg-gray-800 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <MTRSNavbar />
        <div className="text-center mt-20">
          <div className="text-6xl font-black text-red-600 mb-4">404</div>
          <h1 className="text-2xl font-bold mb-4">Course Not Found</h1>
          <Link href="/courses" className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors inline-block">
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const isDiscounted = course.discountPrice !== null && course.discountPrice !== undefined && course.discountPrice < course.price;
  const level = LEVEL_MAP[course.level] || LEVEL_MAP["all"];

  return (
    <div className="min-h-screen bg-black text-white">
      <MTRSNavbar />

      {/* ─── HERO ─── */}
      <div className="relative pt-20 pb-0 overflow-hidden">
        {/* BG blur */}
        <div className="absolute inset-0">
          <img
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80"}
            alt=""
            className="w-full h-full object-cover opacity-10 blur-md scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/90 to-black" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 pt-8 pb-12">
          {/* Breadcrumb */}
          <Link href="/courses" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium mb-8 transition-colors group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Courses
          </Link>

          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Info */}
            <div>
              <div className="flex gap-2 mb-5">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${level.bg} ${level.color}`}>
                  {level.label}
                </span>
                {course.featured && (
                  <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-red-600/90 text-white border border-red-500">
                    ⭐ Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-5xl font-black leading-tight mb-5">
                {course.title}
              </h1>
              <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-7">
                {course.shortDescription || course.description || "A comprehensive training program by Team Momen Tarek."}
              </p>

              {/* Stats */}
              <div className="flex flex-wrap gap-5 text-sm font-medium text-gray-300">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-red-500" />
                  <span>{course.duration || 0} Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-red-500" />
                  <span>{course.enrollmentCount || 0} Enrolled</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-yellow-400 fill-current" />
                  <span>{course.rating?.toFixed(1) || "New"} Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy size={16} className="text-red-500" />
                  <span>Certificate</span>
                </div>
              </div>

              {/* Mobile Price + Enroll */}
              <div className="mt-8 lg:hidden bg-gray-900 border border-white/15 rounded-2xl p-5">
                <div className="mb-4">
                  {isDiscounted ? (
                    <div>
                      <span className="text-gray-500 text-base line-through mr-2">{course.price} EGP</span>
                      <span className="text-3xl font-black text-red-500">{course.discountPrice} EGP</span>
                    </div>
                  ) : (
                    <span className="text-3xl font-black text-white">{course.price > 0 ? `${course.price} EGP` : "Free"}</span>
                  )}
                </div>
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white py-4 rounded-xl font-black text-lg transition-colors flex items-center justify-center gap-2"
                >
                  {!user && <LogIn size={18} />}
                  {enrolling ? "جارٍ التسجيل..." : user ? "Enroll Now" : "سجّل دخولك للالتحاق"}
                </button>
              </div>
            </div>

            {/* Thumbnail */}
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/15 shadow-2xl group cursor-pointer" onClick={() => {}}>
              <img
                src={course.thumbnailUrl || "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80"}
                alt={course.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-red-600/90 rounded-full flex items-center justify-center backdrop-blur-sm transform group-hover:scale-110 transition-transform shadow-2xl">
                  <PlayCircle size={36} className="text-white ml-1" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MAIN CONTENT ─── */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-10">

          {/* Left: Content */}
          <div className="lg:col-span-2 space-y-10">
            {/* About */}
            <section>
              <h2 className="text-2xl md:text-3xl font-black mb-5">
                About This <span className="text-red-600">Course</span>
              </h2>
              <p className="text-gray-300 leading-relaxed text-base md:text-lg">
                {course.description || "A comprehensive, professionally designed training program by Team Momen Tarek. This course will help you develop the skills, discipline, and mindset needed to excel in your training journey."}
              </p>
            </section>

            {/* What you'll learn */}
            <section className="bg-gray-900 border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-black mb-5 flex items-center gap-2">
                <BookOpen size={20} className="text-red-500" /> What You'll Learn
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  "Master fundamental techniques", "Improve conditioning",
                  "Competition preparation", "Mental toughness training",
                  "Advanced strategy & tactics", "Certificate upon completion"
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                    <CheckCircle2 size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Curriculum */}
            <section>
              <h2 className="text-2xl font-black mb-5">Course Curriculum</h2>
              {course.lessons && course.lessons.length > 0 ? (
                <div className="space-y-3">
                  {course.lessons.map((lesson, idx) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between bg-gray-900 border border-white/10 rounded-xl p-4 hover:border-red-600/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-red-600/20 border border-red-600/30 flex items-center justify-center text-red-400 font-bold text-sm flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">{lesson.title}</div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                            <span className="flex items-center gap-1"><Clock size={11} /> {lesson.duration || 0}m</span>
                            {lesson.isFree && (
                              <span className="text-red-400 font-bold border border-red-600/30 rounded px-1.5 py-0.5">FREE Preview</span>
                            )}
                          </div>
                        </div>
                      </div>
                      {lesson.isFree ? (
                        <button className="text-red-500 hover:text-red-400 transition-colors">
                          <PlayCircle size={22} />
                        </button>
                      ) : (
                        <Lock size={18} className="text-gray-600" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 border border-white/10 rounded-2xl text-gray-500">
                  <BookOpen size={32} className="mx-auto mb-3 opacity-50" />
                  <p>Curriculum details coming soon.</p>
                </div>
              )}
            </section>

            {/* Instructor */}
            <section className="bg-gray-900 border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-black mb-5 flex items-center gap-2">
                <Award size={20} className="text-red-500" /> Your Coach
              </h2>
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <img
                  src={course.instructorAvatar || TEAM_LOGO}
                  alt={course.instructorName}
                  className="w-20 h-20 rounded-xl object-contain bg-black border border-white/10 flex-shrink-0"
                />
                <div>
                  <h3 className="text-lg font-black text-white mb-1">{course.instructorName || "Coach Momen Tarek"}</h3>
                  <div className="text-red-500 text-xs font-semibold mb-3">Master Trainer & Champion Builder</div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {course.instructorBio || "Egypt's leading BJJ coach with 200+ medals, training 300+ athletes. Dedicated to developing champions and pushing athletes beyond their perceived limits."}
                  </p>
                </div>
              </div>
            </section>

            {/* Course Chat */}
            <section>
              <h2 className="text-2xl font-black mb-5 flex items-center gap-2">
                <MessageCircle size={22} className="text-red-500" /> نقاش الكورس
              </h2>
              <CourseChat courseId={courseId} isEnrolled={isEnrolled} />
            </section>
          </div>

          {/* Right: Sticky Purchase Card (desktop only) */}
          <div className="hidden lg:block">
            <div className="sticky top-24 bg-gray-900 border border-white/15 rounded-2xl p-6 shadow-2xl">
              {/* Price */}
              <div className="mb-5">
                {isDiscounted ? (
                  <div>
                    <div className="text-gray-500 text-sm line-through">{course.price} EGP</div>
                    <div className="text-4xl font-black text-red-500">{course.discountPrice} EGP</div>
                    <div className="text-green-400 text-xs font-semibold mt-1">
                      Save {Math.round(((course.price - (course.discountPrice ?? 0)) / course.price) * 100)}% off
                    </div>
                  </div>
                ) : (
                  <div className="text-4xl font-black text-white">
                    {course.price > 0 ? `${course.price} EGP` : "Free"}
                  </div>
                )}
              </div>

              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white py-4 rounded-xl font-black text-lg transition-all transform hover:scale-105 mb-3 shadow-xl flex items-center justify-center gap-2"
              >
                {!user && <LogIn size={18} />}
                {enrolling ? "جارٍ التسجيل..." : user ? "Enroll Now" : "سجّل دخولك للالتحاق"}
              </button>
              <p className="text-center text-xs text-gray-500 mb-6">
                {user ? "Secure payment. Instant access." : "مجاني — أنشئ حسابك في ثوانٍ"}
              </p>

              <div className="border-t border-white/10 pt-5 space-y-3">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Includes:</div>
                {[
                  "Full lifetime access",
                  "Access on all devices",
                  "Certificate of completion",
                  "Community access",
                  "Direct coach support",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-gray-300 text-sm">
                    <CheckCircle2 size={15} className="text-red-500 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── FOOTER ─── */}
      <footer className="bg-black border-t border-white/10 py-6 px-4 mt-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <img src={TEAM_LOGO} alt="MTRS" className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-white font-black text-sm">TEAM MOMEN <span className="text-red-600">TAREK</span></span>
          </Link>
          <div className="text-gray-600 text-xs">© {new Date().getFullYear()} Team Momen Tarek</div>
          <Link href="/admin" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">Admin Panel</Link>
        </div>
      </footer>
    </div>
  );
}

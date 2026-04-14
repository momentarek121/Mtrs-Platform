import React, { useEffect, useRef } from "react";
import { Link } from "wouter";
import { useListCourses, useListProducts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { ChevronRight, Star, Instagram, Play, Check, ArrowRight } from "lucide-react";

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("opacity-100", "translate-y-0");
          el.classList.remove("opacity-0", "translate-y-8");
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function RevealSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`opacity-0 translate-y-8 transition-all duration-700 ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function LandingPage() {
  const { data: courses = [] } = useListCourses({ featured: true, status: "published" });
  const { data: products = [] } = useListProducts({ featured: true, status: "active" });

  const stats = [
    { value: "500+", label: "Active Members" },
    { value: "10+", label: "Years of Experience" },
    { value: "50+", label: "Competition Medals" },
    { value: "8", label: "Expert Coaches" },
  ];

  const programs = [
    {
      title: "Fundamentals (Gi)",
      level: "All Levels",
      desc: "Core positions, escapes, submissions. The perfect foundation for every grappler.",
      schedule: "Mon / Wed / Fri",
      color: "#101828",
    },
    {
      title: "No-Gi / Grappling",
      level: "Intermediate",
      desc: "Faster-paced grip-free training ideal for competition and MMA crossover.",
      schedule: "Tue / Thu / Sat",
      color: "#E7000B",
    },
    {
      title: "Competition Team",
      level: "Advanced",
      desc: "Structured drilling, live sparring, and tournament prep for serious competitors.",
      schedule: "Mon–Sat",
      color: "#101828",
    },
  ];

  const testimonials = [
    {
      name: "Ahmed Al-Rashid",
      belt: "Blue Belt · 2 years",
      text: "Joining MTRS was the best decision I've made. The coaching is world-class and the community keeps you accountable every single day.",
    },
    {
      name: "Sara Khalid",
      belt: "Purple Belt · 4 years",
      text: "I came in as a complete beginner. Two years later I competed at nationals. MTRS gave me the tools and the belief to do it.",
    },
    {
      name: "Omar Mansour",
      belt: "White Belt · 6 months",
      text: "The structure here is incredible. You can feel the progression week by week. Best investment I've ever made in myself.",
    },
  ];

  const instagramPosts = [
    { likes: "1.2k", comments: "48" },
    { likes: "890", comments: "32" },
    { likes: "2.1k", comments: "76" },
    { likes: "654", comments: "21" },
    { likes: "1.8k", comments: "55" },
    { likes: "977", comments: "38" },
  ];

  return (
    <Layout>
      {/* ─────────────── HERO ─────────────── */}
      <section className="relative min-h-[100vh] flex items-center overflow-hidden bg-[#101828]">
        {/* Background image with overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-bg.png"
            alt="MTRS BJJ Training"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101828] via-[#101828]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
          <div className="max-w-2xl">
            {/* Label */}
            <div className="inline-flex items-center gap-2 bg-[#E7000B]/10 border border-[#E7000B]/30 px-4 py-1.5 rounded-full text-[#E7000B] text-xs font-bold uppercase tracking-widest mb-8">
              <span className="w-2 h-2 rounded-full bg-[#E7000B] animate-pulse" />
              MTRS Brazilian Jiu-Jitsu
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-tight mb-6">
              Train Hard.<br />
              <span className="text-[#E7000B]">Compete.</span><br />
              Represent.
            </h1>

            <p className="text-lg text-gray-300 mb-10 max-w-xl leading-relaxed">
              A community of grapplers committed to growth — from white belt to black belt, gi and no-gi. Join MTRS and become who you're meant to be.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/courses"
                className="flex items-center justify-center gap-2 bg-[#E7000B] text-white px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-[#c5000a] transition-all duration-200 shadow-lg shadow-[#E7000B]/30 text-base"
                data-testid="button-start-training"
              >
                Our Legacy
                <ChevronRight size={18} />
              </Link>
              <Link
                href="/store"
                className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-white/20 transition-all duration-200 text-base"
                data-testid="button-gear-up"
              >
                <Play size={16} className="fill-white" />
                Team Shop
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
          <div className="w-[1px] h-12 bg-gradient-to-b from-white/0 to-white/40" />
          <span className="text-white/40 text-xs uppercase tracking-widest">Scroll</span>
        </div>
      </section>

      {/* ─────────────── STATS BAR ─────────────── */}
      <section className="bg-[#E7000B] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <RevealSection key={i} delay={i * 100}>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-black text-white mb-1">{stat.value}</div>
                  <div className="text-white/80 text-sm font-semibold uppercase tracking-wide">{stat.label}</div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── ABOUT / OUR STORY ─────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <RevealSection>
              <div>
                <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Who We Are</p>
                <h2 className="text-4xl md:text-5xl font-black text-[#101828] leading-tight mb-6">
                  More Than a Gym.<br />
                  <span className="text-[#E7000B]">A Brotherhood.</span>
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                  MTRS was built on one belief: the mat is the great equalizer. Whether you're a complete beginner looking for confidence or a seasoned competitor chasing gold, you belong here.
                </p>
                <p className="text-gray-600 text-lg leading-relaxed mb-10">
                  We train Gi, No-Gi, and self-defense — because real jiu-jitsu prepares you for every situation. On the mats, belts earn respect. Off them, character does.
                </p>
                <blockquote className="border-l-4 border-[#E7000B] pl-5 mb-10">
                  <p className="text-xl font-bold italic text-[#101828]">
                    "On the mats, belts earn respect. Off them, character does."
                  </p>
                </blockquote>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 bg-[#101828] text-white px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-[#1d2939] transition-colors"
                  data-testid="button-our-story"
                >
                  Join The Team
                  <ArrowRight size={18} />
                </Link>
              </div>
            </RevealSection>

            <RevealSection delay={150}>
              <div className="relative">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden">
                  <img
                    src="/team.png"
                    alt="MTRS Team"
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-6 -left-6 bg-[#E7000B] text-white p-6 rounded-2xl shadow-xl">
                  <div className="text-4xl font-black">10+</div>
                  <div className="text-sm font-semibold text-white/90 uppercase tracking-wide">Years on the mats</div>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ─────────────── PROGRAMS ─────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center mb-16">
              <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">What We Offer</p>
              <h2 className="text-4xl md:text-5xl font-black text-[#101828] mb-4">Find Your Game</h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Professional programs for every level — from complete beginners to elite competitors.
              </p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {programs.map((prog, i) => (
              <RevealSection key={i} delay={i * 120}>
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                  <div
                    className="w-12 h-1.5 rounded-full mb-6"
                    style={{ backgroundColor: prog.color }}
                  />
                  <span className="inline-block bg-gray-100 text-gray-600 text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full mb-4">
                    {prog.level}
                  </span>
                  <h3 className="text-xl font-black text-[#101828] mb-3">{prog.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-6">{prog.desc}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-medium">{prog.schedule}</span>
                    <Link
                      href="/courses"
                      className="text-[#E7000B] font-bold flex items-center gap-1 group-hover:gap-2 transition-all"
                      data-testid={`link-program-${i}`}
                    >
                      View <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>

          <RevealSection delay={400}>
            <div className="text-center mt-10">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 border-2 border-[#101828] text-[#101828] px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-[#101828] hover:text-white transition-all"
                data-testid="button-all-programs"
              >
                View All Programs
                <ChevronRight size={18} />
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ─────────────── FEATURED COURSES ─────────────── */}
      {courses.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                <div>
                  <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Online Courses</p>
                  <h2 className="text-4xl md:text-5xl font-black text-[#101828]">Elite Programs</h2>
                </div>
                <Link
                  href="/courses"
                  className="flex items-center gap-2 text-[#E7000B] font-bold uppercase tracking-wide text-sm hover:gap-3 transition-all mt-6 md:mt-0"
                  data-testid="link-all-courses"
                >
                  All Courses <ArrowRight size={16} />
                </Link>
              </div>
            </RevealSection>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {courses.slice(0, 3).map((course, i) => (
                <RevealSection key={course.id} delay={i * 100}>
                  <Link href={`/courses/${course.id}`} data-testid={`card-course-${course.id}`}>
                    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer">
                      <div className="aspect-video bg-gray-100 overflow-hidden relative">
                        {course.thumbnailUrl ? (
                          <img
                            src={course.thumbnailUrl}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <span className="text-gray-400 text-4xl font-black">BJJ</span>
                          </div>
                        )}
                        {course.featured && (
                          <span className="absolute top-3 left-3 bg-[#E7000B] text-white text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="bg-gray-100 text-gray-600 text-xs font-semibold uppercase px-2 py-0.5 rounded">{course.level}</span>
                          {course.rating && (
                            <div className="flex items-center gap-1">
                              <Star size={12} className="fill-[#E7000B] text-[#E7000B]" />
                              <span className="text-xs font-bold text-[#101828]">{course.rating}</span>
                            </div>
                          )}
                        </div>
                        <h3 className="font-black text-[#101828] text-lg mb-2 leading-tight">{course.title}</h3>
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2">{course.shortDescription || course.description}</p>
                        <div className="flex items-center justify-between">
                          <div>
                            {course.discountPrice ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xl font-black text-[#E7000B]">{course.discountPrice} SAR</span>
                                <span className="text-sm text-gray-400 line-through">{course.price} SAR</span>
                              </div>
                            ) : (
                              <span className="text-xl font-black text-[#101828]">{course.price} SAR</span>
                            )}
                          </div>
                          <span className="text-[#E7000B] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                            Enroll <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── WHY MTRS ─────────────── */}
      <section className="py-24 bg-[#101828]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <RevealSection>
              <div>
                <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Why MTRS</p>
                <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-8">
                  We Show Up.<br />We Perform.
                </h2>
                <div className="space-y-4">
                  {[
                    "World-class instructors with proven competition records",
                    "Structured curriculum for all skill levels",
                    "Gi, No-Gi, and self-defense classes every week",
                    "Competition team with dedicated tournament prep",
                    "Strong community — teammates become brothers",
                    "Free trial for all new members",
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E7000B] flex items-center justify-center mt-0.5">
                        <Check size={11} className="text-white" strokeWidth={3} />
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 mt-10 bg-[#E7000B] text-white px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-[#c5000a] transition-colors"
                  data-testid="button-start-free-trial"
                >
                  Start Free Trial
                  <ChevronRight size={18} />
                </Link>
              </div>
            </RevealSection>

            <RevealSection delay={150}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { num: "500+", label: "Active Members" },
                  { num: "50+", label: "Competition Medals" },
                  { num: "10+", label: "Years of Training" },
                  { num: "8", label: "Expert Coaches" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-colors"
                  >
                    <div className="text-4xl font-black text-[#E7000B] mb-2">{item.num}</div>
                    <div className="text-gray-400 text-sm font-semibold uppercase tracking-wide">{item.label}</div>
                  </div>
                ))}
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ─────────────── TEAM STORE ─────────────── */}
      {products.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                <div>
                  <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Official Merchandise</p>
                  <h2 className="text-4xl md:text-5xl font-black text-[#101828]">Team Store</h2>
                </div>
                <Link
                  href="/store"
                  className="flex items-center gap-2 text-[#E7000B] font-bold uppercase tracking-wide text-sm hover:gap-3 transition-all mt-6 md:mt-0"
                  data-testid="link-full-store"
                >
                  Full Store <ArrowRight size={16} />
                </Link>
              </div>
            </RevealSection>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {products.slice(0, 4).map((product, i) => (
                <RevealSection key={product.id} delay={i * 80}>
                  <Link href={`/store/${product.id}`} data-testid={`card-product-${product.id}`}>
                    <div className="group cursor-pointer">
                      <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <span className="text-gray-400 font-black text-2xl">MTRS</span>
                          </div>
                        )}
                      </div>
                      <h3 className="font-bold text-[#101828] text-sm mb-1 leading-tight">{product.name}</h3>
                      <div className="flex items-center gap-2">
                        {product.discountPrice ? (
                          <>
                            <span className="font-black text-[#E7000B]">{product.discountPrice} SAR</span>
                            <span className="text-xs text-gray-400 line-through">{product.price} SAR</span>
                          </>
                        ) : (
                          <span className="font-black text-[#101828]">{product.price} SAR</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── TESTIMONIALS ─────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center mb-16">
              <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Our Community</p>
              <h2 className="text-4xl md:text-5xl font-black text-[#101828]">What Our Team Says</h2>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <RevealSection key={i} delay={i * 100}>
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} size={16} className="fill-[#E7000B] text-[#E7000B]" />
                    ))}
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E7000B] flex items-center justify-center text-white font-black text-sm">
                      {t.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-[#101828] text-sm">{t.name}</div>
                      <div className="text-gray-400 text-xs">{t.belt}</div>
                    </div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── INSTAGRAM ─────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center mb-12">
              <p className="text-[#E7000B] text-sm font-bold uppercase tracking-widest mb-4">Follow Our Journey</p>
              <h2 className="text-4xl md:text-5xl font-black text-[#101828] mb-4">Life on the Mats</h2>
              <p className="text-gray-500 text-lg">See what we're up to on and off the mats.</p>
            </div>
          </RevealSection>

          {/* Instagram grid placeholder */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-10">
            {instagramPosts.map((post, i) => (
              <RevealSection key={i} delay={i * 60}>
                <a
                  href="https://www.instagram.com/mtrs_bjj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative group block"
                  data-testid={`link-instagram-${i}`}
                >
                  <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300" />
                  <div className="absolute inset-0 bg-[#101828]/0 group-hover:bg-[#101828]/60 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="text-white text-center text-xs font-bold">
                      <div className="flex items-center gap-1 justify-center">
                        <Star size={10} className="fill-white" />
                        {post.likes}
                      </div>
                    </div>
                  </div>
                </a>
              </RevealSection>
            ))}
          </div>

          <RevealSection delay={400}>
            <div className="text-center">
              <a
                href="https://www.instagram.com/mtrs_bjj"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border-2 border-[#101828] text-[#101828] px-8 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-[#101828] hover:text-white transition-all"
                data-testid="button-instagram"
              >
                <Instagram size={20} />
                View More on Instagram
              </a>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ─────────────── FINAL CTA ─────────────── */}
      <section className="py-28 bg-[#E7000B] relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.1) 10px, rgba(255,255,255,.1) 11px)",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <RevealSection>
            <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
              Ready to Roll?
            </h2>
            <p className="text-white/80 text-xl max-w-xl mx-auto mb-10 font-medium leading-relaxed">
              Your first class is on us. Come feel the difference that elite coaching makes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 bg-white text-[#E7000B] px-10 py-4 font-black uppercase tracking-wide rounded-lg hover:bg-gray-100 transition-all text-lg shadow-xl"
                data-testid="button-free-trial"
              >
                Start Free Trial
                <ChevronRight size={20} />
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center justify-center gap-2 bg-transparent border-2 border-white text-white px-10 py-4 font-bold uppercase tracking-wide rounded-lg hover:bg-white/10 transition-all text-lg"
                data-testid="button-team-store"
              >
                Team Store
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>
    </Layout>
  );
}

import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { useListCourses, useListProducts } from "@workspace/api-client-react";
import { CourseCard } from "@/components/ui/CourseCard";
import { ProductCard } from "@/components/ui/ProductCard";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ChevronRight, Target, Zap, Shield, Users } from "lucide-react";

export function LandingPage() {
  const { data: courses = [], isLoading: isLoadingCourses } = useListCourses({ featured: true, status: "published" });
  const { data: products = [], isLoading: isLoadingProducts } = useListProducts({ featured: true, status: "active" });

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero-bg.png" 
            alt="Elite training facility" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container relative z-10 px-4">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold tracking-wider uppercase text-sm mb-6">
              <Zap size={16} /> Elite Arabic Training
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase leading-[0.9] mb-6">
              Forge Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-600">Legacy</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
              Premium coaching, professional courses, and elite gear for athletes who refuse to settle for average. Train with champions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="h-14 px-8 text-lg font-bold uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90" asChild>
                <Link href="/courses">Start Training</Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold uppercase tracking-wider border-border hover:bg-muted" asChild>
                <Link href="/store">Gear Up</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats/Features Section */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-6">
                <Target size={32} />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-wide mb-3">Elite Curriculum</h3>
              <p className="text-muted-foreground leading-relaxed">Expert-crafted programs designed to push your limits and maximize your performance.</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-6">
                <Users size={32} />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-wide mb-3">Pro Coaches</h3>
              <p className="text-muted-foreground leading-relaxed">Learn directly from industry veterans, champions, and master trainers.</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-6">
                <Shield size={32} />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-wide mb-3">Premium Gear</h3>
              <p className="text-muted-foreground leading-relaxed">High-performance apparel and equipment built to withstand the toughest sessions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-32 relative">
        <div className="container px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-4">Elite <span className="text-primary">Programs</span></h2>
              <p className="text-xl text-muted-foreground max-w-2xl">Master your discipline with our most intensive training courses.</p>
            </div>
            <Button variant="ghost" className="uppercase font-bold tracking-wider group" asChild>
              <Link href="/courses">
                View All Courses <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
            </Button>
          </div>

          {isLoadingCourses ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-[450px] rounded-xl bg-card animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.slice(0, 3).map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Team/About Section */}
      <section className="py-32 bg-card relative overflow-hidden border-y border-border">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-card z-10" />
          <img src="/team.png" alt="Coaching Team" className="w-full h-full object-cover grayscale" />
        </div>
        
        <div className="container px-4 relative z-20">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-8">
              The <span className="text-primary">MTRS</span> Standard
            </h2>
            <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
              We are a collective of elite athletes, master trainers, and industry professionals dedicated to elevating Arabic fitness and skills training.
            </p>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              We don't do average. Every course, every product, every piece of content is engineered for maximum impact and undeniable results.
            </p>
            
            <div className="grid grid-cols-2 gap-8 mb-10">
              <div>
                <div className="text-4xl font-black text-foreground mb-2">50k+</div>
                <div className="text-sm font-bold uppercase tracking-wider text-primary">Active Members</div>
              </div>
              <div>
                <div className="text-4xl font-black text-foreground mb-2">200+</div>
                <div className="text-sm font-bold uppercase tracking-wider text-primary">Masterclasses</div>
              </div>
            </div>
            
            <Button size="lg" className="font-bold uppercase tracking-wider">Meet The Team</Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-32">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-4">Official <span className="text-primary">Gear</span></h2>
              <p className="text-xl text-muted-foreground max-w-2xl">Train in the same premium apparel our coaches wear.</p>
            </div>
            <Button variant="ghost" className="uppercase font-bold tracking-wider group" asChild>
              <Link href="/store">
                Open Store <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
            </Button>
          </div>

          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-[400px] rounded-xl bg-card animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.slice(0, 4).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-multiply pointer-events-none" />
        <div className="container px-4 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tight text-primary-foreground mb-8">
            Ready to Dominate?
          </h2>
          <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10 font-medium">
            Join thousands of athletes transforming their lives through the MTRS platform.
          </p>
          <Button size="lg" variant="secondary" className="h-16 px-10 text-xl font-black uppercase tracking-widest text-primary bg-primary-foreground hover:bg-white hover:scale-105 transition-all shadow-2xl">
            Join The Elite
          </Button>
        </div>
      </section>
    </Layout>
  );
}

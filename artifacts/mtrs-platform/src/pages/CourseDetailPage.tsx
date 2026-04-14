import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { 
  useGetCourse, getGetCourseQueryKey,
  useCreateEnrollment
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayCircle, Clock, Star, Trophy, Users, CheckCircle2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id || "0", 10);
  
  const { data: course, isLoading } = useGetCourse(courseId, { 
    query: { enabled: !!courseId, queryKey: getGetCourseQueryKey(courseId) } 
  });

  const createEnrollment = useCreateEnrollment();
  const [enrolling, setEnrolling] = useState(false);

  const handleEnroll = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      await createEnrollment.mutateAsync({
        data: {
          courseId: course.id,
          studentName: "Guest User", // Mock data since no auth
          studentEmail: "guest@example.com",
          amountPaid: course.discountPrice || course.price
        }
      });
      toast.success("Successfully enrolled!", {
        description: `You are now enrolled in ${course.title}.`
      });
    } catch (e) {
      toast.error("Failed to enroll");
    } finally {
      setEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container px-4 py-20">
          <Skeleton className="h-[400px] w-full rounded-xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
            <div>
              <Skeleton className="h-[300px] w-full rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="container px-4 py-32 text-center">
          <h1 className="text-4xl font-bold mb-4">Course Not Found</h1>
          <Button asChild><Link href="/courses">Back to Courses</Link></Button>
        </div>
      </Layout>
    );
  }

  const isDiscounted = course.discountPrice !== null && course.discountPrice !== undefined && course.discountPrice < course.price;

  return (
    <Layout>
      {/* Hero Section */}
      <div className="bg-card border-b border-border pt-12 pb-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80"} 
            alt={course.title}
            className="w-full h-full object-cover opacity-20 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        
        <div className="container px-4 relative z-10 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex gap-2 mb-6">
                <Badge variant="secondary" className="font-bold uppercase tracking-wider">{course.level}</Badge>
                {course.featured && <Badge className="font-bold uppercase tracking-wider bg-primary text-primary-foreground">Featured</Badge>}
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-tight">
                {course.title}
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                {course.shortDescription || course.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                <div className="flex items-center gap-2">
                  <Clock className="text-primary" size={20} />
                  <span>{course.duration || 0} Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="text-primary" size={20} />
                  <span>{course.enrollmentCount || 0} Enrolled</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="text-primary" size={20} />
                  <span>{course.rating?.toFixed(1) || "New"} Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="text-primary" size={20} />
                  <span>Certificate Included</span>
                </div>
              </div>
            </div>
            
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-border shadow-2xl group cursor-pointer">
              <img 
                src={course.thumbnailUrl || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80"} 
                alt="Course Preview"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-colors group-hover:bg-black/20">
                <div className="w-20 h-20 bg-primary/90 rounded-full flex items-center justify-center text-primary-foreground backdrop-blur-md transform transition-transform group-hover:scale-110">
                  <PlayCircle size={40} className="ml-2" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            {/* About */}
            <section>
              <h2 className="text-3xl font-black uppercase tracking-tight mb-6">About This <span className="text-primary">Course</span></h2>
              <div className="prose prose-invert max-w-none text-muted-foreground text-lg leading-relaxed">
                {course.description ? (
                  <p>{course.description}</p>
                ) : (
                  <p>Comprehensive training program designed to elevate your performance. This course covers everything you need to master the discipline.</p>
                )}
              </div>
            </section>

            {/* Curriculum */}
            <section>
              <h2 className="text-3xl font-black uppercase tracking-tight mb-6">Curriculum</h2>
              <div className="space-y-4">
                {course.lessons && course.lessons.length > 0 ? (
                  course.lessons.map((lesson, index) => (
                    <div key={lesson.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">{lesson.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Clock size={14}/> {lesson.duration || 0}m</span>
                            {lesson.isFree && <span className="text-primary font-bold uppercase text-xs px-2 py-0.5 bg-primary/10 rounded">Preview</span>}
                          </div>
                        </div>
                      </div>
                      <div>
                        {lesson.isFree ? (
                          <Button variant="ghost" size="icon" className="text-primary hover:text-primary hover:bg-primary/10">
                            <PlayCircle size={24} />
                          </Button>
                        ) : (
                          <Lock size={20} className="text-muted-foreground mr-2" />
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-muted rounded-xl p-8 text-center text-muted-foreground">
                    Curriculum details coming soon.
                  </div>
                )}
              </div>
            </section>

            {/* Instructor */}
            <section className="bg-card border border-border rounded-2xl p-8">
              <h2 className="text-2xl font-black uppercase tracking-tight mb-6">Your Coach</h2>
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <img 
                  src={course.instructorAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${course.instructorName}&backgroundColor=0a0a0a&textColor=D4AF37`} 
                  alt={course.instructorName}
                  className="w-32 h-32 rounded-xl object-cover border border-border"
                />
                <div>
                  <h3 className="text-xl font-bold mb-2">{course.instructorName}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    {course.instructorBio || "Elite performance coach with years of experience training champions. Dedicated to pushing athletes beyond their perceived limits."}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-card border border-border rounded-2xl p-6 shadow-xl">
              <div className="mb-6">
                {isDiscounted ? (
                  <div className="flex flex-col">
                    <span className="text-muted-foreground text-lg line-through">${course.price.toFixed(2)}</span>
                    <span className="text-4xl font-black text-primary">${course.discountPrice?.toFixed(2)}</span>
                  </div>
                ) : (
                  <span className="text-4xl font-black text-foreground">${course.price.toFixed(2)}</span>
                )}
              </div>

              <Button 
                size="lg" 
                className="w-full h-14 text-lg font-bold uppercase tracking-wider mb-4 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleEnroll}
                disabled={enrolling}
              >
                {enrolling ? "Enrolling..." : "Enroll Now"}
              </Button>
              <p className="text-center text-sm text-muted-foreground mb-8">Secure payment. Instant access.</p>

              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-sm mb-4">What's included:</h4>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle2 size={18} className="text-primary" />
                  <span>Full lifetime access</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle2 size={18} className="text-primary" />
                  <span>Access on mobile and TV</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle2 size={18} className="text-primary" />
                  <span>Certificate of completion</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle2 size={18} className="text-primary" />
                  <span>Exclusive community access</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

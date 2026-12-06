import React from "react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Course } from "@workspace/api-client-react";
import { Clock, PlayCircle, Star } from "lucide-react";

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const isDiscounted = course.discountPrice !== null && course.discountPrice !== undefined && course.discountPrice < course.price;
  
  return (
    <Link href={`/courses/${course.id}`} className="group block" data-testid={`card-course-${course.id}`}>
      <Card className="h-full overflow-hidden bg-card hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
        <div className="relative aspect-video overflow-hidden">
          <img 
            src={course.thumbnailUrl || "/images/mtr-academy-team.jpg"}
            alt={course.thumbnailUrl ? course.title : "فريق MTR أثناء التدريب على رياضات القتال"}
            width={1084}
            height={768}
            loading="lazy"
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105 grayscale-[20%] group-hover:grayscale-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
          
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge variant="secondary" className="bg-background/80 backdrop-blur text-foreground font-bold uppercase">
              {course.level}
            </Badge>
            {course.featured && (
              <Badge variant="default" className="bg-primary text-primary-foreground font-bold uppercase shadow-lg">
                Featured
              </Badge>
            )}
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
              <div className="flex items-center gap-1">
                <Clock size={16} className="text-primary" />
                <span>{course.duration || 0}h</span>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-background/80 backdrop-blur px-2 py-1 rounded text-sm font-bold text-primary">
              <Star size={14} className="fill-current" />
              <span>{course.rating?.toFixed(1) || "New"}</span>
            </div>
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center text-primary-foreground backdrop-blur-sm transform scale-50 group-hover:scale-100 transition-transform duration-300 delay-100">
              <PlayCircle size={32} />
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {course.shortDescription || course.description || "Master your skills with this comprehensive program."}
          </p>
          
          <div className="flex items-center gap-3 mt-auto">
            <div className="w-8 h-8 rounded-full bg-muted overflow-hidden border border-border">
              <img src={course.instructorAvatar || "/images/moamen-tarek.png"} alt={course.instructorName} width={755} height={1112} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              By <span className="text-foreground">{course.instructorName}</span>
            </span>
          </div>
        </CardContent>

        <CardFooter className="p-6 pt-0 flex justify-between items-center">
          <div className="flex flex-col">
            {isDiscounted ? (
              <>
                <span className="text-muted-foreground text-sm line-through">${course.price.toFixed(2)}</span>
                <span className="text-2xl font-black text-primary">${course.discountPrice?.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-2xl font-black text-foreground">${course.price.toFixed(2)}</span>
            )}
          </div>
          <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-1">
            Enroll Now <span className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

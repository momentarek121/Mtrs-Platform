import React from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useListCourses, useDeleteCourse, getListCoursesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminCoursesList() {
  const { data: courses = [], isLoading } = useListCourses();
  const deleteCourse = useDeleteCourse();
  const queryClient = useQueryClient();

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    
    try {
      await deleteCourse.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
      toast.success("Course deleted successfully");
    } catch (e) {
      toast.error("Failed to delete course");
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight mb-2">Courses</h1>
          <p className="text-muted-foreground">Manage your training programs.</p>
        </div>
        <Button asChild className="font-bold uppercase tracking-wider">
          <Link href="/admin/courses/new"><Plus className="mr-2" size={18} /> New Course</Link>
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-bold uppercase tracking-wider">Course</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Level</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Status</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Price</TableHead>
              <TableHead className="font-bold uppercase tracking-wider text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No courses found. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => (
                <TableRow key={course.id} className="border-border border-b last:border-0 hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-muted overflow-hidden">
                        {course.thumbnailUrl && <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <div className="font-bold text-foreground">{course.title}</div>
                        <div className="text-sm text-muted-foreground">{course.instructorName}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase">{course.level}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={course.status === 'published' ? 'default' : 'secondary'} className="uppercase">
                      {course.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-bold">
                    ${course.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/courses/${course.id}/edit`}><Edit size={16} /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(course.id)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}

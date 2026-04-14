import React from "react";
import { Link, useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateCourse, 
  useUpdateCourse, 
  useGetCourse, 
  getGetCourseQueryKey,
  useListCategories,
  Course
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ArrowLeft, Save, BookOpen } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { LessonsEditor } from "@/components/admin/LessonsEditor";

const courseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  shortDescription: z.string().optional().nullable(),
  price: z.coerce.number().min(0, "Price must be >= 0"),
  discountPrice: z.coerce.number().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean().default(false),
  categoryId: z.coerce.number().optional().nullable(),
  instructorName: z.string().min(1, "Instructor name is required"),
  level: z.enum(["beginner", "intermediate", "advanced", "all"]),
  language: z.string().default("Arabic"),
  duration: z.coerce.number().optional().nullable(),
  thumbnailUrl: z.string().optional().nullable(),
});

type CourseFormValues = z.infer<typeof courseSchema>;

export function CourseForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== "new";
  const courseId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: categories = [] } = useListCategories();
  
  const { data: course, isLoading: courseLoading } = useGetCourse(courseId, {
    query: { enabled: isEdit, queryKey: getGetCourseQueryKey(courseId) }
  });

  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      shortDescription: "",
      price: 0,
      discountPrice: null,
      status: "draft",
      featured: false,
      categoryId: null,
      instructorName: "MTRS Coach",
      level: "all",
      language: "Arabic",
      duration: null,
      thumbnailUrl: "",
    },
  });

  React.useEffect(() => {
    if (isEdit && course) {
      form.reset({
        title: course.title,
        slug: course.slug,
        description: course.description,
        shortDescription: course.shortDescription,
        price: course.price,
        discountPrice: course.discountPrice,
        status: course.status,
        featured: course.featured,
        categoryId: course.categoryId,
        instructorName: course.instructorName,
        level: course.level,
        language: course.language,
        duration: course.duration,
        thumbnailUrl: course.thumbnailUrl,
      });
    }
  }, [isEdit, course, form]);

  const onSubmit = async (data: CourseFormValues) => {
    try {
      if (isEdit) {
        await updateCourse.mutateAsync({ id: courseId, data });
        queryClient.invalidateQueries({ queryKey: getGetCourseQueryKey(courseId) });
        toast.success("Course updated successfully");
      } else {
        await createCourse.mutateAsync({ data });
        toast.success("Course created successfully");
        setLocation("/admin/courses");
      }
    } catch (e) {
      toast.error("Failed to save course");
      console.error(e);
    }
  };

  if (isEdit && courseLoading) {
    return <AdminLayout><div>Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/courses"><ArrowLeft size={20} /></Link>
        </Button>
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight mb-2">
            {isEdit ? "Edit Course" : "New Course"}
          </h1>
          <p className="text-muted-foreground">Fill in the details for your training program.</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 max-w-4xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="discountPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount Price ($) (Optional)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} value={field.value || ''} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                        <SelectItem value="all">All Levels</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="instructorName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instructor Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (Hours)</FormLabel>
                    <FormControl><Input type="number" {...field} value={field.value || ''} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="shortDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Description</FormLabel>
                  <FormControl><Textarea rows={2} {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Description</FormLabel>
                  <FormControl><Textarea rows={6} {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="thumbnailUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Thumbnail URL</FormLabel>
                  <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-background">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Featured Course</FormLabel>
                    <div className="text-sm text-muted-foreground">Display this course prominently on the landing page.</div>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-6 border-t border-border">
              <Button type="submit" size="lg" className="font-bold uppercase tracking-wider" disabled={createCourse.isPending || updateCourse.isPending}>
                <Save className="mr-2" size={18} />
                {isEdit ? "Update Course" : "Create Course"}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {isEdit && (
        <div className="max-w-4xl mt-8">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen size={20} className="text-[#E7000B]" />
            <h2 className="text-xl font-black text-[#101828]">الدروس والمحتوى</h2>
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">فيديو · API · Google Meet</span>
          </div>
          <LessonsEditor courseId={courseId} />
        </div>
      )}
    </AdminLayout>
  );
}

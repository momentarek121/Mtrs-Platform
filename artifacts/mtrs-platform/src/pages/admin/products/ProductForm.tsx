import React from "react";
import { Link, useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateProduct, 
  useUpdateProduct, 
  useGetProduct, 
  getGetProductQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ArrowLeft, Save, Plus, Trash2, ImagePlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  shortDescription: z.string().optional().nullable(),
  price: z.coerce.number().min(0, "Price must be >= 0"),
  discountPrice: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().min(0, "Stock must be >= 0"),
  status: z.enum(["active", "inactive"]),
  featured: z.boolean().default(false),
  category: z.string().optional().nullable(),
  sku: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  galleryImages: z.array(z.string()).optional().nullable(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== "new";
  const productId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [galleryUrls, setGalleryUrls] = React.useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = React.useState("");
  
  const { data: product, isLoading: productLoading } = useGetProduct(productId, {
    query: { enabled: isEdit, queryKey: getGetProductQueryKey(productId) }
  });

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      shortDescription: "",
      price: 0,
      discountPrice: null,
      stock: 10,
      status: "active",
      featured: false,
      category: "",
      sku: "",
      imageUrl: "",
    },
  });

  React.useEffect(() => {
    if (isEdit && product) {
      form.reset({
        name: product.name,
        slug: product.slug,
        description: product.description,
        shortDescription: product.shortDescription,
        price: product.price,
        discountPrice: product.discountPrice,
        stock: product.stock,
        status: product.status,
        featured: product.featured,
        category: product.category,
        sku: product.sku,
        imageUrl: product.imageUrl,
      });
      setGalleryUrls((product as any).galleryImages || []);
    }
  }, [isEdit, product, form]);

  const addGalleryUrl = () => {
    const url = newGalleryUrl.trim();
    if (url && !galleryUrls.includes(url)) {
      setGalleryUrls(prev => [...prev, url]);
      setNewGalleryUrl("");
    }
  };

  const removeGalleryUrl = (idx: number) => {
    setGalleryUrls(prev => prev.filter((_, i) => i !== idx));
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      const payload = { ...data, galleryImages: galleryUrls };
      if (isEdit) {
        await updateProduct.mutateAsync({ id: productId, data: payload });
        queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
        toast.success("تم تحديث المنتج بنجاح");
      } else {
        await createProduct.mutateAsync({ data: payload });
        toast.success("تم إنشاء المنتج بنجاح");
        setLocation("/admin/products");
      }
    } catch (e) {
      toast.error("فشل حفظ المنتج");
      console.error(e);
    }
  };

  if (isEdit && productLoading) {
    return <AdminLayout><div>Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products"><ArrowLeft size={20} /></Link>
        </Button>
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight mb-2">
            {isEdit ? "Edit Product" : "New Product"}
          </h1>
          <p className="text-muted-foreground">Manage your store item details.</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 max-w-4xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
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
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock Quantity</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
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
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category (e.g. Apparel, Accessories)</FormLabel>
                    <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SKU</FormLabel>
                    <FormControl><Input {...field} value={field.value || ''} /></FormControl>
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
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>الصورة الرئيسية (URL)</FormLabel>
                  <FormControl><Input placeholder="https://..." {...field} value={field.value || ''} /></FormControl>
                  {field.value && (
                    <img src={field.value} alt="" className="mt-2 w-24 h-24 rounded-lg object-cover border border-border" />
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Gallery Images */}
            <div className="space-y-3 rounded-lg border border-border p-4 bg-background">
              <div className="flex items-center gap-2 mb-1">
                <ImagePlus size={18} className="text-primary" />
                <span className="font-bold text-sm">صور إضافية (جاليري)</span>
                <span className="text-xs text-muted-foreground">— يمكنك إضافة أكثر من صورة</span>
              </div>

              {/* Existing gallery thumbnails */}
              {galleryUrls.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {galleryUrls.map((url, idx) => (
                    <div key={idx} className="relative group">
                      <img src={url} alt="" className="w-20 h-20 rounded-lg object-cover border border-border" />
                      <button
                        type="button"
                        onClick={() => removeGalleryUrl(idx)}
                        className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add new URL */}
              <div className="flex gap-2">
                <Input
                  placeholder="أضف رابط صورة جديدة..."
                  value={newGalleryUrl}
                  onChange={e => setNewGalleryUrl(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addGalleryUrl(); }}}
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addGalleryUrl} size="icon">
                  <Plus size={16} />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">اضغط Enter أو زر + لإضافة الصورة</p>
            </div>

            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-background">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Featured Product</FormLabel>
                    <div className="text-sm text-muted-foreground">Display this product prominently on the store page.</div>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-6 border-t border-border">
              <Button type="submit" size="lg" className="font-bold uppercase tracking-wider" disabled={createProduct.isPending || updateProduct.isPending}>
                <Save className="mr-2" size={18} />
                {isEdit ? "Update Product" : "Create Product"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}

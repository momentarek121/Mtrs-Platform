import React from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useListProducts, useDeleteProduct, getListProductsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminProductsList() {
  const { data: products = [], isLoading } = useListProducts();
  const deleteProduct = useDeleteProduct();
  const queryClient = useQueryClient();

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    try {
      await deleteProduct.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      toast.success("Product deleted successfully");
    } catch (e) {
      toast.error("Failed to delete product");
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight mb-2">Products</h1>
          <p className="text-muted-foreground">Manage your store inventory.</p>
        </div>
        <Button asChild className="font-bold uppercase tracking-wider">
          <Link href="/admin/products/new"><Plus className="mr-2" size={18} /> New Product</Link>
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-bold uppercase tracking-wider">Product</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Stock</TableHead>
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
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No products found. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id} className="border-border border-b last:border-0 hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-muted overflow-hidden flex items-center justify-center p-1">
                        {product.imageUrl && <img src={product.imageUrl} alt="" className="w-full h-full object-contain" />}
                      </div>
                      <div>
                        <div className="font-bold text-foreground">{product.name}</div>
                        <div className="text-sm text-muted-foreground">{product.category || 'Uncategorized'}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={product.stock <= 0 ? "text-destructive font-bold" : ""}>
                      {product.stock} in stock
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.status === 'active' ? 'default' : 'secondary'} className="uppercase">
                      {product.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-bold text-[#E7000B]">
                    {product.price.toLocaleString("ar-EG")} ج.م
                    {product.discountPrice && (
                      <div className="text-xs text-gray-400 line-through font-normal">
                        {product.discountPrice.toLocaleString("ar-EG")} ج.م
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" title="عرض في المتجر" asChild>
                        <Link href={`/store/${product.id}`}><ExternalLink size={15} className="text-blue-500" /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" title="تعديل" asChild>
                        <Link href={`/admin/products/${product.id}/edit`}><Edit size={15} /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" title="حذف" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(product.id)}>
                        <Trash2 size={15} />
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

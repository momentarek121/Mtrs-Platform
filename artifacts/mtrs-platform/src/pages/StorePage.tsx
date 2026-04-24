import React from "react";
import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/ui/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function StorePage() {
  const { data: products = [], isLoading: productsLoading } = useListProducts({ status: "active" });

  return (
    <Layout>
      <div className="bg-card border-b border-border pt-16 pb-12 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-30 pointer-events-none hidden md:block">
          <img src="/product-shirt.png" alt="Apparel" className="w-full h-full object-cover object-right" />
          <div className="absolute inset-0 bg-gradient-to-r from-card to-transparent" />
        </div>
        <div className="container px-4 relative z-10">
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6">Official <span className="text-primary">Gear</span></h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Premium athletic apparel and equipment. Built for performance, designed for champions.
          </p>
        </div>
      </div>

      <div className="container px-4 py-16">
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-[300px] w-full rounded-xl" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-card rounded-xl border border-border border-dashed">
            <h3 className="text-2xl font-bold mb-2">Store is empty</h3>
            <p className="text-muted-foreground">New gear drops coming soon. Check back later.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

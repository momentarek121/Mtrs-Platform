import React from "react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { ProductCard } from "@/components/ui/ProductCard";
import { useListProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useSiteSettings } from "@/lib/site-settings";
import { useLang } from "@/lib/language";

export function StorePage() {
  const { data: products = [], isLoading: productsLoading } = useListProducts({ status: "active" });
  const settings = useSiteSettings();
  const { t } = useLang();

  const storeTitle = settings.store_title || t("store.title");
  const storeSubtitle = settings.store_subtitle || t("store.subtitle");
  const emptyTitle = settings.store_empty_title || t("store.empty");
  const emptyDesc = settings.store_empty_desc || t("store.empty.desc");

  return (
    <StoreLayout>
      <div className="bg-card border-b border-border pt-16 pb-12 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-30 pointer-events-none hidden md:block">
          <img src="/product-shirt.png" alt="Apparel" className="w-full h-full object-cover object-right" />
          <div className="absolute inset-0 bg-gradient-to-r from-card to-transparent" />
        </div>
        <div className="container px-4 relative z-10">
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6">
            {storeTitle.includes(" ") ? (
              <>
                {storeTitle.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="text-primary">{storeTitle.split(" ").pop()}</span>
              </>
            ) : (
              <span className="text-primary">{storeTitle}</span>
            )}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">{storeSubtitle}</p>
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
            <h3 className="text-2xl font-bold mb-2">{emptyTitle}</h3>
            <p className="text-muted-foreground">{emptyDesc}</p>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}

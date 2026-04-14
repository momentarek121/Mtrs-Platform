import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, Shield, Truck, RotateCcw } from "lucide-react";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id || "0", 10);
  
  const { data: product, isLoading } = useGetProduct(productId, { 
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) } 
  });

  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    toast.success("Added to cart", {
      description: `${quantity}x ${product.name} has been added to your cart.`
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container px-4 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-8 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container px-4 py-32 text-center">
          <h1 className="text-4xl font-bold mb-4">Product Not Found</h1>
          <Button asChild><Link href="/store">Back to Store</Link></Button>
        </div>
      </Layout>
    );
  }

  const isDiscounted = product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice < product.price;
  const isOutOfStock = product.stock <= 0;

  return (
    <Layout>
      <div className="container px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Image */}
          <div className="bg-card border border-border rounded-3xl p-8 flex items-center justify-center relative overflow-hidden aspect-square">
            <div className="absolute inset-0 bg-gradient-to-tr from-background/40 to-transparent z-0" />
            <img 
              src={product.imageUrl || "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80"} 
              alt={product.name}
              className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
            />
            {isDiscounted && (
              <div className="absolute top-8 right-8 bg-destructive text-destructive-foreground px-4 py-2 font-black text-xl uppercase transform rotate-3 shadow-2xl z-20">
                Sale
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex gap-2 mb-4">
              {product.category && (
                <Badge variant="secondary" className="font-bold uppercase tracking-wider">{product.category}</Badge>
              )}
              {isOutOfStock && (
                <Badge variant="destructive" className="font-bold uppercase tracking-wider">Out of Stock</Badge>
              )}
            </div>

            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4 leading-tight">
              {product.name}
            </h1>

            <div className="mb-8">
              {isDiscounted ? (
                <div className="flex items-end gap-4">
                  <span className="text-4xl font-black text-primary">${product.discountPrice?.toFixed(2)}</span>
                  <span className="text-xl text-muted-foreground line-through pb-1">${product.price.toFixed(2)}</span>
                </div>
              ) : (
                <span className="text-4xl font-black text-foreground">${product.price.toFixed(2)}</span>
              )}
            </div>

            <div className="prose prose-invert max-w-none text-muted-foreground text-lg leading-relaxed mb-10">
              <p>{product.description || product.shortDescription || "Premium quality gear designed for elite performance."}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <div className="flex items-center border border-border rounded-lg h-14 bg-background">
                <button 
                  className="px-4 h-full text-xl font-bold hover:text-primary transition-colors disabled:opacity-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={isOutOfStock}
                >
                  -
                </button>
                <div className="w-12 text-center font-bold text-lg">{quantity}</div>
                <button 
                  className="px-4 h-full text-xl font-bold hover:text-primary transition-colors disabled:opacity-50"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={isOutOfStock}
                >
                  +
                </button>
              </div>
              <Button 
                size="lg" 
                className="flex-1 h-14 text-lg font-bold uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
              >
                <ShoppingBag className="mr-2" size={20} />
                {isOutOfStock ? "Sold Out" : "Add to Cart"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-border">
              <div className="flex flex-col items-center text-center gap-2">
                <Shield className="text-primary" size={24} />
                <span className="font-bold text-sm uppercase">Premium Quality</span>
                <span className="text-xs text-muted-foreground">Built to last</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <Truck className="text-primary" size={24} />
                <span className="font-bold text-sm uppercase">Fast Shipping</span>
                <span className="text-xs text-muted-foreground">Worldwide delivery</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <RotateCcw className="text-primary" size={24} />
                <span className="font-bold text-sm uppercase">Free Returns</span>
                <span className="text-xs text-muted-foreground">Within 30 days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

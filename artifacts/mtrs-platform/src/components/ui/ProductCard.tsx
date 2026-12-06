import React from "react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Product } from "@workspace/api-client-react";
import { useCart } from "@/lib/cart";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ProductImagePlaceholder } from "@/components/ui/ProductImagePlaceholder";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const isDiscounted = product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice < product.price;
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product);
    toast.success("أُضيف للسلة", {
      description: `تمت إضافة ${product.name} إلى سلة التسوق.`
    });
  };

  return (
    <Link href={`/store/${product.id}`} className="group block" data-testid={`card-product-${product.id}`}>
      <Card className="h-full overflow-hidden bg-card hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 flex flex-col hover:shadow-xl hover:shadow-primary/10">
        <div className="relative aspect-square overflow-hidden bg-muted flex items-center justify-center p-6">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              width={800}
              height={800}
              loading="lazy"
              className="object-contain w-full h-full transition-transform duration-500 group-hover:scale-110 drop-shadow-2xl"
            />
          ) : (
            <ProductImagePlaceholder />
          )}
          
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.category && (
              <Badge variant="secondary" className="bg-background/80 backdrop-blur text-foreground font-bold shadow-sm">
                {product.category}
              </Badge>
            )}
            {product.featured && (
              <Badge variant="default" className="bg-primary text-primary-foreground font-bold shadow-lg">
                حصري
              </Badge>
            )}
            {product.stock === 0 && (
              <Badge variant="destructive" className="font-bold shadow-lg">
                نفذ المنتج
              </Badge>
            )}
          </div>
          
          {isDiscounted && (
            <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-2 py-1 font-black text-sm transform rotate-3 shadow-lg">
              خصم
            </div>
          )}

          {/* Gallery indicator */}
          {(product as any).galleryImages && (product as any).galleryImages.length > 0 && (
            <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-full">
              +{(product as any).galleryImages.length} صور
            </div>
          )}
        </div>

        <CardContent className="p-6 pb-2 flex-grow">
          <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2">
            {product.shortDescription || product.description}
          </p>
        </CardContent>

        <CardFooter className="p-6 pt-4 flex justify-between items-end">
          <div className="flex flex-col">
            {isDiscounted ? (
              <>
                <span className="text-muted-foreground text-sm line-through">{product.price.toFixed(0)} ج.م</span>
                <span className="text-2xl font-black text-primary">{product.discountPrice?.toFixed(0)} ج.م</span>
              </>
            ) : (
              <span className="text-2xl font-black text-foreground">{product.price.toFixed(0)} ج.م</span>
            )}
          </div>
          <Button 
            onClick={handleAddToCart}
            variant="outline" 
            size="icon"
            className="rounded-full w-10 h-10 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all group-hover:scale-110"
            disabled={product.stock === 0}
            data-testid={`button-add-cart-${product.id}`}
          >
            <ShoppingBag size={18} />
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}

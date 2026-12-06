import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { useGetProduct, useListProducts, getGetProductQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, Shield, Truck, RotateCcw, ChevronRight, Star, Package, ArrowLeft, Check, Tag, Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductImagePlaceholder } from "@/components/ui/ProductImagePlaceholder";

const TEAM_LOGO = "/images/mtr-wolf-emblem.png";

const CATEGORY_COLOR: Record<string, string> = {
  "راش جارد":    "#E7000B",
  "اكسسوارات":  "#F59E0B",
  "مكملات":      "#22C55E",
  "ملابس":       "#6366F1",
};

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id || "0", 10);

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) }
  });
  const { data: allProducts = [] } = useListProducts({ status: "active" });

  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const gallery: string[] = React.useMemo(() => {
    const imgs: string[] = [];
    if ((product as any)?.galleryImages?.length) imgs.push(...(product as any).galleryImages);
    if (product?.imageUrl && !imgs.includes(product.imageUrl)) imgs.unshift(product.imageUrl);
    return imgs;
  }, [product]);

  const related = React.useMemo(() =>
    allProducts.filter(p => p.id !== productId && p.category === product?.category).slice(0, 4),
  [allProducts, productId, product]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAdded(true);
    toast.success(`${product.name} أُضيف إلى السلة`, {
      description: `${quantity} قطعة — ${(isDiscounted ? product.discountPrice! : product.price).toFixed(0)} ج.م`
    });
    setTimeout(() => setAdded(false), 2000);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#101828]">
          <div className="container px-4 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <Skeleton className="aspect-square w-full rounded-2xl bg-white/5" />
              <div className="space-y-6">
                {[1,2,3,4,5].map(i => <Skeleton key={i} className={`h-${i===1?12:i===4?32:8} w-${i===2?"1/3":i===3?"full":"3/4"} bg-white/5`} />)}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#101828] flex items-center justify-center">
          <div className="text-center py-32">
            <div className="text-6xl mb-4">📦</div>
            <h1 className="text-3xl font-black text-white mb-4">المنتج غير موجود</h1>
            <Link href="/store" className="inline-flex items-center gap-2 bg-[#E7000B] text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition-colors">
              <ArrowLeft size={16} /> العودة للمتجر
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const isDiscounted = product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice < product.price;
  const isOutOfStock = product.stock <= 0;
  const discountPct = isDiscounted ? Math.round(100 - (product.discountPrice! / product.price) * 100) : 0;
  const catColor = CATEGORY_COLOR[product.category || ""] || "#E7000B";
  const displayPrice = isDiscounted ? product.discountPrice! : product.price;

  return (
    <Layout>
      <div className="min-h-screen bg-[#101828]">

        {/* ─── BREADCRUMB ─── */}
        <div className="bg-[#0d1520] border-b border-white/10">
          <div className="container px-4 py-3 flex items-center gap-2 text-xs text-gray-500">
            <Link href="/store" className="hover:text-white transition-colors">المتجر</Link>
            <ChevronRight size={12} />
            {product.category && (
              <>
                <span style={{ color: catColor }} className="font-bold">{product.category}</span>
                <ChevronRight size={12} />
              </>
            )}
            <span className="text-gray-400 truncate max-w-[200px]">{product.name}</span>
          </div>
        </div>

        {/* ─── MAIN CONTENT ─── */}
        <div className="container px-4 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">

            {/* ── LEFT: Image Gallery ── */}
            <div className="flex flex-col gap-3">
              {/* Main image */}
              <div className="relative bg-black rounded-2xl overflow-hidden aspect-square border border-white/10 group">
                {gallery[activeImg] ? (
                  <img
                    src={gallery[activeImg]}
                    alt={product.name}
                    width={800}
                    height={800}
                    className="w-full h-full object-contain p-6 transition-opacity duration-300"
                  />
                ) : (
                  <ProductImagePlaceholder className="absolute inset-0" />
                )}
                {/* Badges */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  {isDiscounted && (
                    <div className="bg-[#E7000B] text-white text-sm font-black px-3 py-1 rounded-full">
                      خصم {discountPct}%
                    </div>
                  )}
                  {isOutOfStock && (
                    <div className="bg-gray-800 text-gray-400 text-sm font-black px-3 py-1 rounded-full border border-gray-700">
                      نفذ المنتج
                    </div>
                  )}
                </div>
                {product.category && (
                  <div className="absolute top-4 left-4">
                    <div className="text-white text-xs font-black px-3 py-1 rounded-full" style={{ backgroundColor: catColor }}>
                      {product.category}
                    </div>
                  </div>
                )}
                {/* Zoom hint */}
                {gallery.length > 0 && (
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-gray-300">
                    صورة {activeImg + 1} / {gallery.length}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        i === activeImg ? "border-[#E7000B] opacity-100" : "border-white/10 opacity-50 hover:opacity-80"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-contain bg-black p-1" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── RIGHT: Details ── */}
            <div className="flex flex-col">
              {/* Category tag */}
              {product.category && (
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={13} style={{ color: catColor }} />
                  <span className="text-sm font-bold" style={{ color: catColor }}>{product.category}</span>
                  {product.featured && (
                    <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 text-xs font-bold px-2 py-0.5 rounded-full">
                      ⭐ مميز
                    </span>
                  )}
                </div>
              )}

              {/* Name */}
              <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4 tracking-tight">
                {product.name}
              </h1>

              {/* SKU */}
              {product.sku && (
                <p className="text-gray-600 text-xs mb-4 font-mono">SKU: {product.sku}</p>
              )}

              {/* Rating mockup */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} className={s <= 4 ? "fill-yellow-400 text-yellow-400" : "text-gray-700 fill-gray-700"} />
                  ))}
                </div>
                <span className="text-gray-400 text-xs">4.8 — (24 تقييم)</span>
              </div>

              {/* Price */}
              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 mb-6">
                {isDiscounted ? (
                  <div className="flex items-end gap-3 flex-wrap">
                    <span className="text-4xl font-black text-[#E7000B]">{product.discountPrice?.toFixed(0)} <span className="text-2xl">ج.م</span></span>
                    <span className="text-xl text-gray-600 line-through pb-1">{product.price.toFixed(0)} ج.م</span>
                    <span className="bg-[#E7000B]/20 text-[#E7000B] text-sm font-black px-2 py-0.5 rounded-full border border-[#E7000B]/40">
                      وفّر {(product.price - product.discountPrice!).toFixed(0)} ج.م
                    </span>
                  </div>
                ) : (
                  <span className="text-4xl font-black text-white">{product.price.toFixed(0)} <span className="text-2xl text-gray-400">ج.م</span></span>
                )}

                {/* Stock indicator */}
                <div className="flex items-center gap-2 mt-3">
                  <div className={`w-2 h-2 rounded-full ${isOutOfStock ? "bg-gray-600" : product.stock < 10 ? "bg-yellow-500" : "bg-green-500"} animate-pulse`} />
                  <span className={`text-xs font-medium ${isOutOfStock ? "text-gray-500" : product.stock < 10 ? "text-yellow-500" : "text-green-500"}`}>
                    {isOutOfStock ? "نفذ المنتج" : product.stock < 10 ? `باقي ${product.stock} قطع فقط!` : "متوفر في المخزن"}
                  </span>
                </div>
              </div>

              {/* Description */}
              {(product.description || product.shortDescription) && (
                <div className="text-gray-400 text-sm leading-relaxed mb-6 border-b border-white/10 pb-6">
                  {product.description || product.shortDescription}
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                {/* Quantity */}
                <div className="flex items-center border border-white/20 rounded-xl bg-black/40 overflow-hidden">
                  <button
                    className="px-4 h-14 text-white hover:text-[#E7000B] transition-colors disabled:opacity-30"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={isOutOfStock}
                  >
                    <Minus size={16} />
                  </button>
                  <div className="w-12 text-center font-black text-white text-lg">{quantity}</div>
                  <button
                    className="px-4 h-14 text-white hover:text-[#E7000B] transition-colors disabled:opacity-30"
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={isOutOfStock}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 h-14 rounded-xl font-black text-base uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                    isOutOfStock
                      ? "bg-gray-800 text-gray-600 cursor-not-allowed"
                      : added
                      ? "bg-green-600 text-white scale-95"
                      : "bg-[#E7000B] hover:bg-red-700 text-white hover:scale-[1.02] active:scale-95 shadow-lg shadow-[#E7000B]/30"
                  }`}
                >
                  {isOutOfStock ? (
                    <><Package size={20} /> نفذ المنتج</>
                  ) : added ? (
                    <><Check size={20} /> أُضيف للسلة!</>
                  ) : (
                    <><ShoppingBag size={20} /> أضف إلى السلة — {(displayPrice * quantity).toFixed(0)} ج.م</>
                  )}
                </button>
              </div>

              {/* Features strip */}
              <div className="grid grid-cols-3 gap-4 py-6 border-t border-white/10">
                {[
                  { icon: Shield,    title: "جودة عالية",  sub: "مواد احترافية" },
                  { icon: Truck,     title: "شحن سريع",   sub: "توصيل لكل مصر" },
                  { icon: RotateCcw, title: "ضمان الاسترجاع", sub: "خلال 14 يوم" },
                ].map(({ icon: Icon, title, sub }) => (
                  <div key={title} className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <Icon size={20} className="text-[#E7000B]" />
                    <span className="font-bold text-xs text-white uppercase">{title}</span>
                    <span className="text-[11px] text-gray-500">{sub}</span>
                  </div>
                ))}
              </div>

              {/* MTR Brand strip */}
              <div className="flex items-center gap-3 bg-[#101828] border border-white/10 rounded-xl p-3 mt-2">
                <img src={TEAM_LOGO} alt="MTR" className="w-10 h-10 rounded-lg border border-[#E7000B]/40 object-contain" />
                <div>
                  <div className="text-white font-black text-sm">MTR Official Store</div>
                  <div className="text-gray-500 text-xs">منتجات رسمية معتمدة من فريق MTR</div>
                </div>
                <div className="mr-auto flex items-center gap-1 text-green-400 text-xs font-bold">
                  <Check size={13} /> منتج أصلي
                </div>
              </div>
            </div>
          </div>

          {/* ─── RELATED PRODUCTS ─── */}
          {related.length > 0 && (
            <div className="mt-16 pt-10 border-t border-white/10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-1 h-6 bg-[#E7000B] rounded-full" />
                <h2 className="text-2xl font-black text-white uppercase tracking-wide">منتجات مشابهة</h2>
                <span className="text-gray-600 text-sm">من نفس الكاتيجوري</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {related.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}
        </div>

        {/* ─── FOOTER ─── */}
        <footer className="border-t border-white/10 py-8 px-4 mt-8">
          <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={TEAM_LOGO} alt="MTR" className="w-8 h-8 rounded-lg border border-[#E7000B]/40 object-contain" />
              <div>
                <div className="text-white font-black text-sm">MTR Store</div>
                <div className="text-gray-500 text-xs">المعدات الرسمية</div>
              </div>
            </div>
            <Link href="/store" className="text-gray-500 text-xs hover:text-white transition-colors flex items-center gap-1">
              <ArrowLeft size={12} /> العودة للمتجر
            </Link>
          </div>
        </footer>
      </div>
    </Layout>
  );
}

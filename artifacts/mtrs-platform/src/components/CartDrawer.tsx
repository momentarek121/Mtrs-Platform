import React from "react";
import { Link } from "wouter";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart";

export function CartDrawer() {
  const { items, isCartOpen, closeCart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed top-0 left-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#101828]">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} className="text-white" />
            <span className="text-white font-bold text-lg">سلة التسوق</span>
            {totalItems > 0 && (
              <span className="bg-[#E7000B] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </div>
          <button onClick={closeCart} className="text-gray-400 hover:text-white transition-colors p-1">
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400 p-8">
              <ShoppingBag size={64} className="text-gray-200" />
              <p className="text-lg font-medium text-gray-500">السلة فارغة</p>
              <p className="text-sm text-gray-400 text-center">أضف منتجات من المتجر لتبدأ التسوق</p>
              <button
                onClick={closeCart}
                className="mt-2 bg-[#E7000B] text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-red-700 transition-colors"
              >
                تصفّح المتجر
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 px-4 py-2">
              {items.map((item) => {
                const price = item.product.discountPrice ?? item.product.price;
                return (
                  <li key={item.product.id} className="py-4 flex gap-3">
                    {/* Image */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag size={28} className="text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#101828] text-sm leading-tight mb-1 line-clamp-2">
                        {item.product.name}
                      </p>
                      <p className="text-[#E7000B] font-bold text-sm">
                        {price.toLocaleString("ar-EG")} ج.م
                      </p>
                      {item.product.discountPrice && (
                        <p className="text-gray-400 text-xs line-through">
                          {item.product.price.toLocaleString("ar-EG")} ج.م
                        </p>
                      )}

                      {/* Quantity */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#E7000B] hover:text-[#E7000B] transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#E7000B] hover:text-[#E7000B] transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="mr-auto text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 space-y-3 bg-gray-50">
            <div className="flex justify-between text-sm text-gray-500">
              <span>المجموع الفرعي ({totalItems} منتج)</span>
              <span className="font-semibold text-[#101828]">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
            </div>
            <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-3">
              <span className="text-[#101828]">الإجمالي</span>
              <span className="text-[#E7000B] text-lg">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full bg-[#E7000B] hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all transform hover:scale-[1.02] active:scale-95"
            >
              اتمام الشراء
              <ArrowRight size={18} />
            </Link>
            <button
              onClick={closeCart}
              className="w-full text-gray-500 hover:text-gray-700 text-sm font-medium py-2 transition-colors"
            >
              مواصلة التسوق
            </button>
          </div>
        )}
      </div>
    </>
  );
}

import React, { useState } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLang } from "@/lib/language";
import { useCurrency } from "@/lib/currency";
import { CheckoutModal } from "./CheckoutModal";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { t, isAr } = useLang();
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const { formatPrice, shippingCost } = useCurrency();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (!open && !checkoutOpen) return null;

  const orderTotal = totalPrice + shippingCost;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40" onClick={onClose}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className={`absolute top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col ${isAr ? "left-0" : "right-0"}`}
            dir={isAr ? "rtl" : "ltr"}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <ShoppingBag size={22} className="text-[#E7000B]" />
                <h2 className="text-lg font-black text-gray-900">{t("cart.title")}</h2>
                {totalItems > 0 && (
                  <span className="bg-[#E7000B] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </div>
              <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                  <ShoppingBag size={48} className="text-gray-200 mb-4" />
                  <p className="font-bold text-gray-500">{t("cart.empty")}</p>
                  <p className="text-sm text-gray-400 mt-1">{t("cart.empty.desc")}</p>
                </div>
              ) : (
                items.map(item => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <div key={item.product.id} className="flex gap-3 p-3 bg-gray-50 rounded-2xl">
                      <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                        <img
                          src={item.product.imageUrl || "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=80"}
                          alt={item.product.name}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-gray-900 truncate">{item.product.name}</p>
                        <p className="text-[#E7000B] font-black text-sm mt-0.5">{formatPrice(price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center rounded-full border border-gray-200 hover:border-[#E7000B] hover:text-[#E7000B] transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stock}
                            className="w-6 h-6 flex items-center justify-center rounded-full border border-gray-200 hover:border-[#E7000B] hover:text-[#E7000B] transition-colors disabled:opacity-40"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 hover:text-red-500 text-gray-300 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                        <p className="font-black text-sm text-gray-900">{formatPrice(price * item.quantity)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-gray-100 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{t("cart.subtotal")}</span>
                    <span>{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t("cart.shipping_cost")}</span>
                    <span className={shippingCost === 0 ? "text-green-600 font-bold" : ""}>
                      {shippingCost === 0 ? t("cart.free_shipping") : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-base border-t border-gray-100 pt-2">
                    <span>{t("cart.total")}</span>
                    <span className="text-[#E7000B]">{formatPrice(orderTotal)}</span>
                  </div>
                </div>
                <button
                  onClick={() => { onClose(); setCheckoutOpen(true); }}
                  className="w-full py-4 bg-[#E7000B] text-white rounded-xl font-black uppercase tracking-wider hover:bg-[#c5000a] transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={18} />
                  {t("cart.checkout")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </>
  );
}

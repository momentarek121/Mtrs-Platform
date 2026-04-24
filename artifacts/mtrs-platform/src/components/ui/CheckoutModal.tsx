import React, { useState } from "react";
import { X, ShoppingBag, Check, CreditCard, Truck, Building2 } from "lucide-react";
import { useLang } from "@/lib/language";
import { useCurrency } from "@/lib/currency";
import { useCart, CartItem } from "@/lib/cart";
import { toast } from "sonner";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: "cod" | "bank";
  notes: string;
}

export function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const { t, isAr } = useLang();
  const { symbol, currency, formatPrice, shippingCost, codEnabled, bankEnabled, bankDetails } = useCurrency();
  const { items, totalPrice, clearCart } = useCart();
  const [form, setForm] = useState<FormData>({
    name: "", email: "", phone: "", city: "", address: "",
    paymentMethod: "cod", notes: ""
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const orderTotal = totalPrice + shippingCost;

  const validate = (): boolean => {
    const errs: Partial<FormData> = {};
    if (!form.name.trim()) errs.name = t("checkout.required");
    if (!form.email.trim() || !form.email.includes("@")) errs.email = t("checkout.required");
    if (!form.phone.trim()) errs.phone = t("checkout.required");
    if (!form.city.trim()) errs.city = t("checkout.required");
    if (!form.address.trim()) errs.address = t("checkout.required");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setPlacing(true);
    try {
      const shippingAddr = JSON.stringify({ city: form.city, address: form.address });
      for (const item of items) {
        const price = item.product.discountPrice || item.product.price;
        const itemTotal = price * item.quantity + (items.indexOf(item) === 0 ? shippingCost : 0);
        await fetch(`${BASE}/api/orders`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: form.name,
            customerEmail: form.email,
            customerPhone: form.phone,
            productId: item.product.id,
            quantity: item.quantity,
            totalAmount: itemTotal,
            shippingCost: items.indexOf(item) === 0 ? shippingCost : 0,
            paymentMethod: form.paymentMethod,
            shippingAddress: shippingAddr,
            currency: currency || "EGP",
            notes: form.notes || null,
          }),
        });
      }
      clearCart();
      setSuccess(true);
    } catch {
      toast.error("Failed to place order. Please try again.");
    }
    setPlacing(false);
  };

  const field = (key: keyof FormData, type = "text") => (
    <div>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={t(`checkout.${key === "paymentMethod" ? "payment" : key}`)}
        className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-1 focus:ring-[#E7000B]/20 transition-all ${errors[key] ? "border-red-400 bg-red-50" : "border-gray-200"}`}
      />
      {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto ${isAr ? "rtl" : "ltr"}`} dir={isAr ? "rtl" : "ltr"}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#E7000B] rounded-xl flex items-center justify-center">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-black text-gray-900">{t("checkout.title")}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {success ? (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-green-600" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">{t("checkout.success")}</h3>
            <p className="text-gray-500 mb-8">{t("checkout.success.desc")}</p>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-[#E7000B] text-white rounded-xl font-bold hover:bg-[#c5000a] transition-colors"
            >
              {t("cart.continue")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-gray-600 mb-3 uppercase tracking-wider">{t("checkout.order_summary")}</h3>
              <div className="space-y-2 mb-3">
                {items.map((item: CartItem) => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.product.name} × {item.quantity}</span>
                    <span className="font-bold">{formatPrice((item.product.discountPrice || item.product.price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-200 pt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t("cart.subtotal")}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t("cart.shipping_cost")}</span>
                  <span className={shippingCost === 0 ? "text-green-600 font-bold" : ""}>
                    {shippingCost === 0 ? t("cart.free_shipping") : formatPrice(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between font-black text-base border-t border-gray-200 pt-2 mt-1">
                  <span>{t("cart.total")}</span>
                  <span className="text-[#E7000B]">{formatPrice(orderTotal)}</span>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div>
              <h3 className="font-bold text-sm text-gray-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                <CreditCard size={14} /> {t("checkout.customer_info")}
              </h3>
              <div className="space-y-3">
                {field("name")}
                <div className="grid grid-cols-2 gap-3">
                  {field("email", "email")}
                  {field("phone", "tel")}
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div>
              <h3 className="font-bold text-sm text-gray-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Truck size={14} /> {t("checkout.shipping_info")}
              </h3>
              <div className="space-y-3">
                {field("city")}
                <textarea
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  placeholder={t("checkout.address")}
                  rows={2}
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-1 focus:ring-[#E7000B]/20 resize-none ${errors.address ? "border-red-400 bg-red-50" : "border-gray-200"}`}
                />
                {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h3 className="font-bold text-sm text-gray-600 mb-3 uppercase tracking-wider">{t("checkout.payment")}</h3>
              <div className="space-y-2">
                {codEnabled && (
                  <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${form.paymentMethod === "cod" ? "border-[#E7000B] bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="payment" value="cod" checked={form.paymentMethod === "cod"} onChange={() => setForm(f => ({ ...f, paymentMethod: "cod" }))} className="accent-[#E7000B]" />
                    <div>
                      <p className="font-bold text-sm">{t("checkout.cod")}</p>
                      <p className="text-xs text-gray-500">{t("checkout.cod.desc")}</p>
                    </div>
                    <Truck size={20} className="ms-auto text-gray-400" />
                  </label>
                )}
                {bankEnabled && (
                  <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${form.paymentMethod === "bank" ? "border-[#E7000B] bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="payment" value="bank" checked={form.paymentMethod === "bank"} onChange={() => setForm(f => ({ ...f, paymentMethod: "bank" }))} className="accent-[#E7000B]" />
                    <div>
                      <p className="font-bold text-sm">{t("checkout.bank")}</p>
                      <p className="text-xs text-gray-500">{t("checkout.bank.desc")}</p>
                    </div>
                    <Building2 size={20} className="ms-auto text-gray-400" />
                  </label>
                )}
              </div>
              {bankEnabled && form.paymentMethod === "bank" && bankDetails && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-xs font-bold text-blue-700 mb-1">{t("checkout.bank_details")}</p>
                  <pre className="text-xs text-blue-600 whitespace-pre-wrap font-sans">{bankDetails}</pre>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <textarea
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Notes (optional / ملاحظات اختيارية)"
                rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#E7000B] focus:ring-1 focus:ring-[#E7000B]/20 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={placing || items.length === 0}
              className="w-full py-4 bg-[#E7000B] text-white rounded-xl font-black text-base uppercase tracking-wider hover:bg-[#c5000a] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {placing ? (
                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />{t("checkout.placing")}</>
              ) : (
                <><ShoppingBag size={18} />{t("checkout.place_order")} — {formatPrice(orderTotal)}</>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

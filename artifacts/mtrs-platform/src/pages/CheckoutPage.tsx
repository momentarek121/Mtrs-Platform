import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, ArrowRight, CheckCircle2, ChevronLeft, Phone, MapPin, User, Mail } from "lucide-react";
import { useCart } from "@/lib/cart";
import { toast } from "@/hooks/use-toast";

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    alternativePhone: "",
    governorate: "",
    city: "",
    address: "",
    notes: "",
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast({ title: "السلة فارغة", description: "أضف منتجات للمتابعة", variant: "destructive" });
      return;
    }
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.governorate.trim() || !form.city.trim() || !form.address.trim()) {
      toast({ title: "بيانات ناقصة", description: "من فضلك أكمل جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name.trim(),
          customerEmail: form.email.trim(),
          customerPhone: form.phone.trim(),
          alternativePhone: form.alternativePhone.trim() || undefined,
          governorate: form.governorate,
          city: form.city.trim(),
          address: form.address.trim(),
          deliveryNotes: form.notes.trim() || undefined,
          marketingConsent,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "فشل إرسال الطلب");

      clearCart();
      setStep("success");
    } catch (error) {
      toast({
        title: "تعذر تسجيل الطلب",
        description: error instanceof Error ? error.message : "حاول مرة أخرى بعد قليل",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center space-y-5">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={44} className="text-green-500" />
          </div>
          <h1 className="text-2xl font-black text-[#101828]">تم تسجيل طلبك</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            شكراً لك <span className="font-bold text-[#101828]">{form.name}</span>.<br />
            سيتواصل معك فريق MTR قريباً على <span className="font-bold">{form.phone}</span> لتأكيد الطلب والتوصيل.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 text-right space-y-1 text-sm">
            <p className="font-bold text-[#101828] mb-2">ملخص الطلب</p>
            {items.length === 0
              ? <p className="text-gray-400">تمت معالجة الطلب بنجاح</p>
              : null}
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <Link
              href="/store"
              className="w-full bg-[#E7000B] hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all"
            >
              العودة للمتجر
            </Link>
            <Link
              href="/"
              className="w-full text-gray-500 hover:text-[#101828] text-sm font-medium py-2 transition-colors"
            >
              الرئيسية
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div className="bg-[#101828] px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate("/store")} className="text-gray-400 hover:text-white transition-colors">
            <ChevronLeft size={22} />
          </button>
          <div className="flex items-center gap-2">
            <img src="/images/mtr-wolf-emblem.png" alt="MTR" width={32} height={32} className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-white font-black text-lg">MTR Store</span>
          </div>
          <span className="text-gray-400 text-sm mr-2">/ إتمام الشراء</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div className="order-last lg:order-first">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-[#101828] flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#E7000B]" />
                ملخص الطلب ({items.length} منتج)
              </h2>
            </div>
            {items.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <ShoppingBag size={48} className="mx-auto mb-3 text-gray-200" />
                <p>السلة فارغة</p>
                <Link href="/store" className="text-[#E7000B] font-semibold text-sm mt-3 inline-block">
                  تسوق الآن ←
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-gray-50 px-4 max-h-80 overflow-y-auto">
                  {items.map((item) => {
                    const price = item.product.discountPrice ?? item.product.price;
                    return (
                      <li key={item.product.id} className="py-4 flex gap-3 items-center">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <ShoppingBag size={20} className="text-gray-300 m-auto mt-3.5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#101828] line-clamp-1">{item.product.name}</p>
                          <p className="text-xs text-gray-400">الكمية: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-bold text-[#E7000B] whitespace-nowrap">
                          {(price * item.quantity).toLocaleString("ar-EG")} ج.م
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>الشحن</span>
                    <span className="text-green-600 font-semibold">سيتم التأكيد</span>
                  </div>
                  <div className="flex justify-between font-black text-base border-t border-gray-200 pt-3">
                    <span className="text-[#101828]">الإجمالي</span>
                    <span className="text-[#E7000B] text-xl">{totalPrice.toLocaleString("ar-EG")} ج.م</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Form */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-[#101828] px-5 py-4">
              <h2 className="text-white font-bold text-lg">بيانات التوصيل</h2>
              <p className="text-gray-400 text-sm">أكمل بياناتك لإتمام الطلب</p>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  الاسم الكامل <span className="text-[#E7000B]">*</span>
                </label>
                <div className="relative">
                  <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="محمد أحمد"
                    required
                    className="w-full pr-9 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B] transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  البريد الإلكتروني <span className="text-[#E7000B]">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="example@email.com"
                    required
                    dir="ltr"
                    className="w-full pr-9 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B] transition-all text-right"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  رقم الهاتف <span className="text-[#E7000B]">*</span>
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="01xxxxxxxxx"
                    required
                    dir="ltr"
                    className="w-full pr-9 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B] transition-all text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  رقم بديل <span className="text-gray-400">(اختياري)</span>
                </label>
                <input
                  type="tel"
                  value={form.alternativePhone}
                  onChange={(e) => set("alternativePhone", e.target.value)}
                  placeholder="01xxxxxxxxx"
                  dir="ltr"
                  inputMode="tel"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                    المحافظة <span className="text-[#E7000B]">*</span>
                  </label>
                  <select
                    value={form.governorate}
                    onChange={(e) => set("governorate", e.target.value)}
                    required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    <option value="">اختر المحافظة</option>
                    {["بورسعيد","القاهرة","الجيزة","الإسكندرية","الدقهلية","البحر الأحمر","البحيرة","الفيوم","الغربية","الإسماعيلية","المنوفية","المنيا","القليوبية","الوادي الجديد","السويس","أسوان","أسيوط","بني سويف","بورسعيد","دمياط","جنوب سيناء","كفر الشيخ","مطروح","الأقصر","قنا","شمال سيناء","سوهاج","الشرقية"].map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                    المدينة / المنطقة <span className="text-[#E7000B]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => set("city", e.target.value)}
                    placeholder="المدينة أو المنطقة"
                    required
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  عنوان التوصيل <span className="text-[#E7000B]">*</span>
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute right-3 top-3 text-gray-400" />
                  <textarea
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                    placeholder="المحافظة، المنطقة، الشارع، رقم المبنى..."
                    required
                    rows={2}
                    className="w-full pr-9 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B] transition-all resize-none"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-[#101828] mb-1.5">
                  ملاحظات إضافية <span className="text-gray-400 font-normal text-xs">(اختياري)</span>
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="أي تعليمات خاصة للتوصيل..."
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E7000B]/30 focus:border-[#E7000B] transition-all resize-none"
                />
              </div>

              {/* Payment info */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
                <p className="font-bold mb-1">💳 طريقة الدفع</p>
                <p>الدفع الإلكتروني غير متاح حتى اعتماد مزوّد الدفع. سيتم تسجيل طلب مبدئي غير مدفوع للتواصل وتأكيد التوفر، ولن يتم تحصيل أي مبلغ الآن.</p>
              </div>

              <label className="flex items-start gap-3 text-sm leading-6 text-gray-600">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(event) => setMarketingConsent(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#E7000B]"
                />
                <span>
                  أوافق اختياريًا على تلقي أخبار وعروض MTR. هذا الاختيار منفصل عن معالجة طلب الشراء ويمكن تغييره لاحقًا.{" "}
                  <Link href="/privacy" className="font-bold text-[#E7000B] underline">سياسة الخصوصية</Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || items.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-[#E7000B] hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl text-base transition-all transform hover:scale-[1.02] active:scale-95"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    تأكيد الطلب
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

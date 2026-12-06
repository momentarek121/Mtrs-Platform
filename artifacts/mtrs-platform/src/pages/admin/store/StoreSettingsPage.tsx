import React, { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface ShippingZone {
  id: number;
  name: string;
  nameAr?: string | null;
  governorates: string[];
  estimatedDays?: string | null;
  isActive: boolean;
}

interface Coupon {
  id: number;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minimumAmount: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "بورسعيد", "الدقهلية", "البحر الأحمر",
  "البحيرة", "الفيوم", "الغربية", "الإسماعيلية", "المنوفية", "المنيا",
  "القليوبية", "الوادي الجديد", "السويس", "أسوان", "أسيوط", "بني سويف",
  "دمياط", "جنوب سيناء", "كفر الشيخ", "مطروح", "الأقصر", "قنا",
  "شمال سيناء", "سوهاج", "الشرقية",
];

export function StoreSettingsPage() {
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoneName, setZoneName] = useState("");
  const [zoneGovernorates, setZoneGovernorates] = useState<string[]>([]);
  const [estimatedDays, setEstimatedDays] = useState("2-4 days");
  const [shippingFee, setShippingFee] = useState("80");
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "fixed">("percentage");
  const [couponValue, setCouponValue] = useState("10");
  const [minimumAmount, setMinimumAmount] = useState("0");

  const load = async () => {
    setLoading(true);
    try {
      const [zoneResponse, couponResponse] = await Promise.all([
        fetch("/api/store/admin/shipping-zones", { credentials: "include" }),
        fetch("/api/store/admin/coupons", { credentials: "include" }),
      ]);
      if (zoneResponse.ok) setZones(await zoneResponse.json());
      if (couponResponse.ok) setCoupons(await couponResponse.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const createZone = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!zoneName.trim() || zoneGovernorates.length === 0) {
      toast.error("Enter a zone name and select governorates");
      return;
    }
    const response = await fetch("/api/store/admin/shipping-zones", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: zoneName.trim(),
        nameAr: zoneName.trim(),
        governorates: zoneGovernorates,
        estimatedDays,
        isActive: true,
      }),
    });
    if (!response.ok) {
      toast.error("Could not create shipping zone");
      return;
    }
    const zone = await response.json();
    await fetch("/api/store/admin/shipping-rates", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zoneId: zone.id, fee: Number(shippingFee), isActive: true }),
    });
    setZoneName("");
    setZoneGovernorates([]);
    toast.success("Shipping zone created");
    await load();
  };

  const createCoupon = async (event: React.FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/store/admin/coupons", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        type: couponType,
        value: Number(couponValue),
        minimumAmount: Number(minimumAmount),
        isActive: true,
      }),
    });
    if (!response.ok) {
      toast.error("Could not create coupon");
      return;
    }
    setCouponCode("");
    toast.success("Coupon created");
    await load();
  };

  return (
    <AdminLayout>
      <div className="p-6 md:p-10" dir="ltr">
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e11d2e]">MTR Official Store</p>
          <h1 className="mt-2 text-3xl font-black text-[#101828]">Store Settings</h1>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-black text-[#101828]">Shipping Zones</h2>
            <form onSubmit={createZone} className="mt-5 space-y-4">
              <Input value={zoneName} onChange={(event) => setZoneName(event.target.value)} placeholder="Zone name" />
              <Select value={zoneGovernorates[0] ?? ""} onValueChange={(value) => setZoneGovernorates((current) => current.includes(value) ? current : [...current, value])}>
                <SelectTrigger><SelectValue placeholder="Add governorate" /></SelectTrigger>
                <SelectContent>
                  {GOVERNORATES.map((governorate) => (
                    <SelectItem key={governorate} value={governorate}>{governorate}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {zoneGovernorates.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {zoneGovernorates.map((governorate) => (
                    <button
                      type="button"
                      key={governorate}
                      onClick={() => setZoneGovernorates((current) => current.filter((item) => item !== governorate))}
                      className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold"
                    >
                      {governorate} ×
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Input value={shippingFee} onChange={(event) => setShippingFee(event.target.value)} type="number" min="0" placeholder="Shipping fee EGP" />
                <Input value={estimatedDays} onChange={(event) => setEstimatedDays(event.target.value)} placeholder="2-4 days" />
              </div>
              <Button type="submit" className="w-full bg-[#e11d2e] font-black">Create Shipping Zone</Button>
            </form>

            <div className="mt-6 space-y-2">
              {loading ? <p className="text-sm text-gray-400">Loading...</p> : zones.map((zone) => (
                <div key={zone.id} className="rounded-xl border border-gray-100 p-4">
                  <p className="font-black text-[#101828]">{zone.name}</p>
                  <p className="mt-1 text-xs text-gray-500">{zone.governorates.join("، ")}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-black text-[#101828]">Discount Codes</h2>
            <form onSubmit={createCoupon} className="mt-5 space-y-4">
              <Input value={couponCode} onChange={(event) => setCouponCode(event.target.value)} placeholder="Coupon code" />
              <Select value={couponType} onValueChange={(value) => setCouponType(value as "percentage" | "fixed")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed EGP</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input value={couponValue} onChange={(event) => setCouponValue(event.target.value)} type="number" min="0" placeholder="Value" />
                <Input value={minimumAmount} onChange={(event) => setMinimumAmount(event.target.value)} type="number" min="0" placeholder="Minimum EGP" />
              </div>
              <Button type="submit" className="w-full bg-[#e11d2e] font-black">Create Coupon</Button>
            </form>

            <div className="mt-6 space-y-2">
              {loading ? <p className="text-sm text-gray-400">Loading...</p> : coupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center justify-between rounded-xl border border-gray-100 p-4">
                  <div>
                    <p className="font-black text-[#101828]">{coupon.code}</p>
                    <p className="text-xs text-gray-500">{coupon.usedCount} used</p>
                  </div>
                  <span className="text-sm font-black text-[#e11d2e]">
                    {coupon.type === "percentage" ? `${coupon.value}%` : `${coupon.value} EGP`}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}

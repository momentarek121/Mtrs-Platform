import React, { useState } from "react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useListOrders, useUpdateOrder, getListOrdersQueryKey, useListProducts } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MessageCircle, Phone, ChevronDown, ChevronUp, ExternalLink,
  Package, ShoppingBag, MapPin, FileText
} from "lucide-react";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending:    { label: "قيد الانتظار", color: "bg-gray-100 text-gray-700" },
  processing: { label: "جارٍ التجهيز", color: "bg-amber-100 text-amber-700" },
  shipped:    { label: "تم الشحن",     color: "bg-blue-100 text-blue-700"  },
  delivered:  { label: "تم التوصيل",   color: "bg-green-100 text-green-700"},
  cancelled:  { label: "ملغي",          color: "bg-red-100 text-red-700"    },
};

function parseNotes(notes: string | null | undefined) {
  if (!notes) return { phone: null, address: null, extra: null };
  const phoneMatch = notes.match(/هاتف:\s*([^\|]+)/);
  const addressMatch = notes.match(/عنوان التوصيل:\s*([^\|]+)/);
  const extrasMatch = notes.match(/ملاحظات:\s*(.+)/);
  return {
    phone: phoneMatch?.[1]?.trim() || null,
    address: addressMatch?.[1]?.trim() || null,
    extra: extrasMatch?.[1]?.trim() || null,
  };
}

function sendWhatsApp(phone: string, customerName: string, orderId: number) {
  const msg = encodeURIComponent(
    `مرحباً ${customerName}،\nبخصوص طلبك رقم #${orderId.toString().padStart(6, "0")} من MTR Store.\n`
  );
  const clean = phone.replace(/[^0-9+]/g, "");
  window.open(`https://wa.me/${clean}?text=${msg}`, "_blank");
}

export function AdminOrdersList() {
  const { data: orders = [], isLoading } = useListOrders();
  const { data: products = [] } = useListProducts();
  const updateOrder = useUpdateOrder();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const productMap = React.useMemo(() => {
    const m: Record<number, { name: string; imageUrl?: string | null }> = {};
    products.forEach(p => { m[p.id] = { name: p.name, imageUrl: p.imageUrl }; });
    return m;
  }, [products]);

  type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

  const handleStatusChange = async (id: number, status: OrderStatus) => {
    try {
      await updateOrder.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      toast.success("تم تحديث حالة الطلب");
    } catch {
      toast.error("فشل تحديث الحالة");
    }
  };

  const toggleExpand = (id: number) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const totalRevenue = orders
    .filter(o => o.status !== "cancelled")
    .reduce((s, o) => s + o.totalAmount, 0);

  const pendingCount = orders.filter(o => o.status === "pending").length;

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tight mb-1">الطلبات</h1>
          <p className="text-gray-400 text-sm">إدارة ومتابعة طلبات المتجر</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-3 text-center shadow-sm">
            <div className="text-2xl font-black text-[#E7000B]">{pendingCount}</div>
            <div className="text-xs text-gray-400 font-semibold mt-0.5">طلبات جديدة</div>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl px-5 py-3 text-center shadow-sm">
            <div className="text-2xl font-black text-green-600">{totalRevenue.toLocaleString("ar-EG")}</div>
            <div className="text-xs text-gray-400 font-semibold mt-0.5">ج.م إجمالي</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-100 bg-gray-50 hover:bg-gray-50">
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500 w-8"></TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">رقم الطلب</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">العميل</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">المنتج</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">الإجمالي</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">التاريخ</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500">الحالة</TableHead>
              <TableHead className="font-bold text-xs uppercase tracking-wider text-gray-500 text-right">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={8}><Skeleton className="h-10 w-full" /></TableCell>
                </TableRow>
              ))
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-40 text-center">
                  <ShoppingBag size={48} className="mx-auto mb-3 text-gray-200" />
                  <p className="text-gray-400">لا توجد طلبات بعد</p>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const { phone, address, extra } = parseNotes(order.notes);
                const product = productMap[order.productId];
                const isExpanded = expanded.has(order.id);
                const status = STATUS_MAP[order.status] ?? { label: order.status, color: "bg-gray-100 text-gray-700" };

                return (
                  <React.Fragment key={order.id}>
                    <TableRow className={`border-gray-50 hover:bg-gray-50/50 transition-colors ${isExpanded ? "bg-gray-50/30" : ""}`}>
                      {/* Expand toggle */}
                      <TableCell className="px-3">
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="text-gray-300 hover:text-[#E7000B] transition-colors"
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </TableCell>

                      {/* Order ID */}
                      <TableCell className="font-mono text-sm font-bold text-gray-700">
                        #{order.id.toString().padStart(6, "0")}
                      </TableCell>

                      {/* Customer */}
                      <TableCell>
                        <div className="font-bold text-[#101828] text-sm">{order.customerName}</div>
                        <div className="text-xs text-gray-400">{order.customerEmail}</div>
                        {phone && (
                          <a
                            href={`tel:${phone}`}
                            className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-0.5"
                          >
                            <Phone size={10} /> {phone}
                          </a>
                        )}
                      </TableCell>

                      {/* Product */}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {product?.imageUrl && (
                            <img src={product.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                          )}
                          <div>
                            <div className="font-semibold text-sm text-[#101828]">
                              {product ? (
                                <Link
                                  href={`/admin/products/${order.productId}/edit`}
                                  className="hover:text-[#E7000B] transition-colors"
                                >
                                  {product.name}
                                </Link>
                              ) : (
                                `منتج #${order.productId}`
                              )}
                            </div>
                            <div className="text-xs text-gray-400">الكمية: {order.quantity}</div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Total */}
                      <TableCell className="font-black text-[#E7000B]">
                        {order.totalAmount.toLocaleString("ar-EG")} ج.م
                      </TableCell>

                      {/* Date */}
                      <TableCell className="text-gray-400 text-sm">
                        {format(new Date(order.createdAt), "d MMM yyyy")}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Select value={order.status} onValueChange={(v) => handleStatusChange(order.id, v as OrderStatus)}>
                          <SelectTrigger className={`w-[150px] h-8 text-xs font-bold rounded-full border-0 ${status.color}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(STATUS_MAP).map(([val, { label }]) => (
                              <SelectItem key={val} value={val}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {phone && (
                            <button
                              onClick={() => sendWhatsApp(phone, order.customerName, order.id)}
                              title="إرسال WhatsApp"
                              className="w-8 h-8 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors"
                            >
                              <MessageCircle size={15} />
                            </button>
                          )}
                          {product && (
                            <Link
                              href={`/store/${order.productId}`}
                              title="عرض في المتجر"
                              className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-500 flex items-center justify-center transition-colors"
                            >
                              <ExternalLink size={15} />
                            </Link>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* Expanded row — details */}
                    {isExpanded && (
                      <TableRow className="bg-gray-50/50 hover:bg-gray-50/50">
                        <TableCell colSpan={8} className="px-6 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            {address && (
                              <div className="flex items-start gap-2 text-gray-600">
                                <MapPin size={15} className="text-[#E7000B] mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="font-bold text-xs text-gray-400 uppercase mb-1">عنوان التوصيل</p>
                                  <p>{address}</p>
                                </div>
                              </div>
                            )}
                            {extra && (
                              <div className="flex items-start gap-2 text-gray-600">
                                <FileText size={15} className="text-blue-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="font-bold text-xs text-gray-400 uppercase mb-1">ملاحظات</p>
                                  <p>{extra}</p>
                                </div>
                              </div>
                            )}
                            {product && (
                              <div className="flex items-start gap-2 text-gray-600">
                                <Package size={15} className="text-purple-500 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="font-bold text-xs text-gray-400 uppercase mb-1">تفاصيل المنتج</p>
                                  <Link
                                    href={`/admin/products/${order.productId}/edit`}
                                    className="text-[#101828] font-semibold hover:text-[#E7000B] transition-colors flex items-center gap-1"
                                  >
                                    {product.name} <ExternalLink size={12} />
                                  </Link>
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}

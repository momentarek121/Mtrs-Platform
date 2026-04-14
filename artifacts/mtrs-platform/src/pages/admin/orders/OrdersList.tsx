import React from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useListOrders, useUpdateOrder, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function AdminOrdersList() {
  const { data: orders = [], isLoading } = useListOrders();
  const updateOrder = useUpdateOrder();
  const queryClient = useQueryClient();

  const handleStatusChange = async (id: number, status: any) => {
    try {
      await updateOrder.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      toast.success("Order status updated");
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-500 hover:bg-green-600 text-white';
      case 'shipped': return 'bg-blue-500 hover:bg-blue-600 text-white';
      case 'processing': return 'bg-amber-500 hover:bg-amber-600 text-white';
      case 'cancelled': return 'bg-red-500 hover:bg-red-600 text-white';
      default: return 'bg-muted text-foreground';
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tight mb-2">Orders</h1>
        <p className="text-muted-foreground">Manage store orders and fulfillment.</p>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-bold uppercase tracking-wider">Order ID</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Customer</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Product</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Total</TableHead>
              <TableHead className="font-bold uppercase tracking-wider">Date</TableHead>
              <TableHead className="font-bold uppercase tracking-wider text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id} className="border-border border-b last:border-0 hover:bg-muted/50">
                  <TableCell className="font-mono text-sm">#{order.id.toString().padStart(6, '0')}</TableCell>
                  <TableCell>
                    <div className="font-bold text-foreground">{order.customerName}</div>
                    <div className="text-sm text-muted-foreground">{order.customerEmail}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    ID #{order.productId} <span className="text-xs">x{order.quantity}</span>
                  </TableCell>
                  <TableCell className="font-bold">
                    ${order.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(order.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Select value={order.status} onValueChange={(v) => handleStatusChange(order.id, v)}>
                      <SelectTrigger className={`w-[140px] ml-auto h-8 text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}

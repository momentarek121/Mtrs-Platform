import React from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, ShoppingBag, ShoppingCart, DollarSign, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  const statCards = [
    { title: "Total Revenue", value: `$${stats?.totalRevenue?.toLocaleString() || 0}`, icon: DollarSign, color: "text-green-500" },
    { title: "Total Courses", value: stats?.totalCourses || 0, icon: BookOpen, color: "text-blue-500" },
    { title: "Total Students", value: stats?.totalStudents || 0, icon: Users, color: "text-purple-500" },
    { title: "Products", value: stats?.totalProducts || 0, icon: ShoppingBag, color: "text-amber-500" },
    { title: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-rose-500" },
    { title: "Recent Enrollments", value: stats?.recentEnrollments || 0, icon: Activity, color: "text-teal-500" },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tight mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Overview of platform performance and metrics.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={stat.color} size={20} />
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-black text-foreground">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}

import React from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth";
import { SiteSettingsProvider } from "@/lib/site-settings";
import { UserAuthProvider } from "@/lib/user-auth";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LanguageProvider } from "@/lib/language";

// Public Pages
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { StoreLoginPage } from "@/pages/StoreLoginPage";
import { CoursesLoginPage } from "@/pages/CoursesLoginPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { CourseDetailPage } from "@/pages/CourseDetailPage";
import { StorePage } from "@/pages/StorePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { CustomOrderPage } from "@/pages/CustomOrderPage";

// Admin Pages
import { AdminLoginPage } from "@/pages/admin/LoginPage";
import { AdminDashboard } from "@/pages/admin/Dashboard";
import { AdminCoursesList } from "@/pages/admin/courses/CoursesList";
import { CourseForm } from "@/pages/admin/courses/CourseForm";
import { AdminProductsList } from "@/pages/admin/products/ProductsList";
import { ProductForm } from "@/pages/admin/products/ProductForm";
import { AdminEnrollmentsList } from "@/pages/admin/enrollments/EnrollmentsList";
import { AdminOrdersList } from "@/pages/admin/orders/OrdersList";
import { AdminCategoriesList } from "@/pages/admin/categories/CategoriesList";
import { AdminCRMPage } from "@/pages/admin/crm/CRMPage";
import { CustomerDetailPage } from "@/pages/admin/crm/CustomerDetailPage";
import { AdminUsersPage } from "@/pages/admin/users/AdminUsersPage";
import { SiteSettingsPage } from "@/pages/admin/settings/SiteSettingsPage";
import { AdminClassesPage } from "@/pages/admin/gym/ClassesPage";
import { AttendancePage } from "@/pages/admin/gym/AttendancePage";
import { MembersPage } from "@/pages/admin/gym/MembersPage";
import { ReportsPage } from "@/pages/admin/reports/ReportsPage";

import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAdminAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101828] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-2 border-[#E7000B] border-t-transparent rounded-full mx-auto mb-4" />
          <span className="text-gray-400 text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={LandingPage} />
      <Route path="/courses" component={CoursesPage} />
      <Route path="/courses/login" component={CoursesLoginPage} />
      <Route path="/courses/:id" component={CourseDetailPage} />
      <Route path="/store" component={StorePage} />
      <Route path="/store/login" component={StoreLoginPage} />
      <Route path="/store/custom-order" component={CustomOrderPage} />
      <Route path="/store/:id" component={ProductDetailPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={LoginPage} />

      {/* Admin Login */}
      <Route path="/admin/login" component={AdminLoginPage} />

      {/* Admin Routes — protected */}
      <Route path="/admin">
        {() => <AdminGuard><AdminDashboard /></AdminGuard>}
      </Route>
      <Route path="/admin/courses">
        {() => <AdminGuard><AdminCoursesList /></AdminGuard>}
      </Route>
      <Route path="/admin/courses/new">
        {() => <AdminGuard><CourseForm /></AdminGuard>}
      </Route>
      <Route path="/admin/courses/:id/edit">
        {() => <AdminGuard><CourseForm /></AdminGuard>}
      </Route>
      <Route path="/admin/products">
        {() => <AdminGuard><AdminProductsList /></AdminGuard>}
      </Route>
      <Route path="/admin/products/new">
        {() => <AdminGuard><ProductForm /></AdminGuard>}
      </Route>
      <Route path="/admin/products/:id/edit">
        {() => <AdminGuard><ProductForm /></AdminGuard>}
      </Route>
      <Route path="/admin/enrollments">
        {() => <AdminGuard><AdminEnrollmentsList /></AdminGuard>}
      </Route>
      <Route path="/admin/orders">
        {() => <AdminGuard><AdminOrdersList /></AdminGuard>}
      </Route>
      <Route path="/admin/categories">
        {() => <AdminGuard><AdminCategoriesList /></AdminGuard>}
      </Route>

      {/* New Admin Routes */}
      <Route path="/admin/crm">
        {() => <AdminGuard><AdminCRMPage /></AdminGuard>}
      </Route>
      <Route path="/admin/crm/:id">
        {() => <AdminGuard><CustomerDetailPage /></AdminGuard>}
      </Route>
      <Route path="/admin/users">
        {() => <AdminGuard><AdminUsersPage /></AdminGuard>}
      </Route>
      <Route path="/admin/settings">
        {() => <AdminGuard><SiteSettingsPage /></AdminGuard>}
      </Route>

      {/* Gym Management Routes */}
      <Route path="/admin/gym">
        {() => <AdminGuard><AdminClassesPage /></AdminGuard>}
      </Route>
      <Route path="/admin/attendance/:classId">
        {() => <AdminGuard><AttendancePage /></AdminGuard>}
      </Route>
      <Route path="/admin/members">
        {() => <AdminGuard><MembersPage /></AdminGuard>}
      </Route>
      <Route path="/admin/reports">
        {() => <AdminGuard><ReportsPage /></AdminGuard>}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <SiteSettingsProvider>
          <UserAuthProvider>
            <AdminAuthProvider>
              <CartProvider>
                <TooltipProvider>
                  <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                    <Router />
                  </WouterRouter>
                  <Toaster />
                </TooltipProvider>
              </CartProvider>
            </AdminAuthProvider>
          </UserAuthProvider>
        </SiteSettingsProvider>
      </QueryClientProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;

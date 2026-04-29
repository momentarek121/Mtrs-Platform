import React from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { CartProvider } from "@/lib/cart";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth";
import { SiteSettingsProvider } from "@/lib/site-settings";
import { UserAuthProvider } from "@/lib/user-auth";
import { CartDrawer } from "@/components/CartDrawer";

// Public Pages
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { CourseDetailPage } from "@/pages/CourseDetailPage";
import { StorePage } from "@/pages/StorePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { CheckoutPage } from "@/pages/CheckoutPage";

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

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4" dir="rtl">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h1 className="text-3xl font-black text-[#101828] mb-2">سياسة الخصوصية</h1>
        <p className="text-gray-400 text-sm mb-8">آخر تحديث: 2025</p>
        <div className="prose prose-gray max-w-none space-y-6 text-gray-600 leading-relaxed">
          <p>نحن في MTR نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. هذه السياسة توضح كيفية جمع واستخدام وحماية المعلومات التي تقدمها لنا.</p>
          <h2 className="text-xl font-bold text-[#101828] mt-6">البيانات التي نجمعها</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>الاسم والبريد الإلكتروني ورقم الهاتف عند التسجيل أو الشراء</li>
            <li>بيانات الطلبات والمشتريات</li>
            <li>بيانات الاستخدام لتحسين تجربتك</li>
          </ul>
          <h2 className="text-xl font-bold text-[#101828] mt-6">كيف نستخدم بياناتك</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>تأكيد الطلبات والتواصل معك بشأن مشترياتك</li>
            <li>إرسال تحديثات عن الكورسات والمنتجات الجديدة (بموافقتك)</li>
            <li>تحسين خدماتنا وتجربة الموقع</li>
          </ul>
          <h2 className="text-xl font-bold text-[#101828] mt-6">التواصل</h2>
          <p>لأي استفسارات تتعلق بالخصوصية، تواصل معنا عبر Instagram: <a href="https://www.instagram.com/mtrs_bjj" className="text-[#E7000B] hover:underline">@mtrs_bjj</a></p>
        </div>
        <a href="/" className="inline-block mt-8 text-[#E7000B] font-semibold hover:underline">← العودة للرئيسية</a>
      </div>
    </div>
  );
}

function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4" dir="rtl">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h1 className="text-3xl font-black text-[#101828] mb-2">شروط الخدمة</h1>
        <p className="text-gray-400 text-sm mb-8">آخر تحديث: 2025</p>
        <div className="prose prose-gray max-w-none space-y-6 text-gray-600 leading-relaxed">
          <p>باستخدامك لموقع MTR فإنك توافق على الشروط والأحكام التالية.</p>
          <h2 className="text-xl font-bold text-[#101828] mt-6">استخدام الموقع</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>يُسمح باستخدام الموقع للأغراض الشخصية غير التجارية فقط</li>
            <li>يُحظر نسخ أو إعادة نشر أي محتوى بدون إذن كتابي</li>
            <li>يجب أن تكون المعلومات المقدمة صحيحة ودقيقة</li>
          </ul>
          <h2 className="text-xl font-bold text-[#101828] mt-6">الطلبات والمشتريات</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>جميع الأسعار بالجنيه المصري وقابلة للتغيير</li>
            <li>الدفع عند الاستلام للطلبات داخل مصر</li>
            <li>حق الإلغاء متاح قبل شحن الطلب</li>
            <li>سيتواصل الفريق معك خلال 24 ساعة لتأكيد الطلب</li>
          </ul>
          <h2 className="text-xl font-bold text-[#101828] mt-6">التواصل</h2>
          <p>لأي استفسارات، تواصل معنا عبر Instagram: <a href="https://www.instagram.com/mtrs_bjj" className="text-[#E7000B] hover:underline">@mtrs_bjj</a></p>
        </div>
        <a href="/" className="inline-block mt-8 text-[#E7000B] font-semibold hover:underline">← العودة للرئيسية</a>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={LandingPage} />
      <Route path="/courses" component={CoursesPage} />
      <Route path="/courses/:id" component={CourseDetailPage} />
      <Route path="/store" component={StorePage} />
      <Route path="/store/:id" component={ProductDetailPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={LoginPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/terms" component={TermsPage} />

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
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider>
        <UserAuthProvider>
          <AdminAuthProvider>
            <CartProvider>
              <TooltipProvider>
                <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                  <Router />
                  <CartDrawer />
                </WouterRouter>
                <Toaster />
                <CustomCursor />
              </TooltipProvider>
            </CartProvider>
          </AdminAuthProvider>
        </UserAuthProvider>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
}

export default App;

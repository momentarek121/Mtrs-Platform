import React from "react";
import { Switch, Route, Router as WouterRouter, useLocation, useRoute } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { CartProvider } from "@/lib/cart";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth";
import { SiteSettingsProvider } from "@/lib/site-settings";
import { UserAuthProvider, useUserAuth } from "@/lib/user-auth";
import { CartDrawer } from "@/components/CartDrawer";

import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { CourseDetailPage } from "@/pages/CourseDetailPage";
import { StorePage } from "@/pages/StorePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { CheckoutPage } from "@/pages/CheckoutPage";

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
import { CoachesPage } from "@/pages/admin/CoachesPage";
import { ControlRoomPage } from "@/pages/admin/ControlRoomPage";
import { SiteSettingsPage } from "@/pages/admin/settings/SiteSettingsPage";
import { AdminClassesPage } from "@/pages/admin/gym/ClassesPage";
import { AttendancePage } from "@/pages/admin/gym/AttendancePage";
import { MembersPage } from "@/pages/admin/gym/MembersPage";
import { ReportsPage } from "@/pages/admin/reports/ReportsPage";
import NotFound from "@/pages/not-found";
import { StoreSettingsPage as AdminStoreSettingsPage } from "@/pages/admin/store/StoreSettingsPage";
import { WebsiteEditorPage } from "@/pages/admin/WebsiteEditorPage";
import { MediaLibraryPage } from "@/pages/admin/MediaLibraryPage";
import { CmsPageRenderer } from "@/components/cms/CmsPageRenderer";
import type { CmsPageContent } from "@/lib/admin-api";
import { AthleteProfileEditor, AthleteProfilePage, AthletesPage, NewsArticlePage, NewsroomPage, PublicCoachesPage } from "@/pages/PublicContentPages";
import { NewsManagementPage, ProfileManagementPage } from "@/pages/admin/ContentManagementPages";

const queryClient = new QueryClient();

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAdminAuth();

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

  if (!user) return <AdminLoginPage />;
  return <>{children}</>;
}

function AdminPermissionGuard({ permission, children }: { permission: string; children: React.ReactNode }) {
  const { hasPermission } = useAdminAuth();
  if (!hasPermission(permission)) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 p-6">
        <section className="max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-black text-[#101828]">Access not granted</h1>
          <p className="mt-2 text-sm text-gray-500">Your account does not have permission to open this area.</p>
        </section>
      </main>
    );
  }
  return <>{children}</>;
}

function UserGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUserAuth();
  if (loading) {
    return <main className="grid min-h-screen place-items-center bg-[#0b0d10] text-white">Loading…</main>;
  }
  if (!user) {
    return <LoginRedirect />;
  }
  return <>{children}</>;
}

function LoginRedirect() {
  const [, navigate] = useLocation();
  React.useEffect(() => { navigate("/login"); }, [navigate]);
  return <main className="grid min-h-screen place-items-center bg-[#0b0d10] text-white">Redirecting…</main>;
}

function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f2f0ea] px-5 py-24 text-[#151515]" dir="rtl">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-black">سياسة الخصوصية</h1>
        <p className="mt-6 leading-8 text-neutral-600">
          نحترم خصوصية زوار MTR Academy ونستخدم البيانات المقدمة فقط لتقديم الخدمات والتواصل بخصوص التجربة التدريبية والطلبات.
        </p>
      </div>
    </main>
  );
}

function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f2f0ea] px-5 py-24 text-[#151515]" dir="rtl">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-black">الشروط والأحكام</h1>
        <p className="mt-6 leading-8 text-neutral-600">
          تخضع المشاركة في أنشطة الأكاديمية للتقييم والتواصل من فريق MTR وتُحدّد تفاصيل التدريب والاشتراك بصورة مباشرة مع الإدارة.
        </p>
      </div>
    </main>
  );
}

function SizeGuidePage() {
  return (
    <main className="min-h-screen bg-[#0b0d10] px-5 py-28 text-white" dir="rtl">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-black tracking-[0.18em] text-[#e11d2e]">MTR SIZE GUIDE</p>
        <h1 className="mt-4 text-4xl font-black">دليل المقاسات</h1>
        <p className="mt-6 leading-8 text-white/65">
          يعتمد مقاس Gi والرashguard والملابس الرياضية على القياسات الدقيقة. اتصل بفريق MTR لتأكيد المقاس المناسب قبل الشراء.
        </p>
      </div>
    </main>
  );
}

function PublicPageRoute() {
  const [, params] = useRoute("/pages/:slug");
  const slug = params?.slug ?? "";
  const [page, setPage] = React.useState<{ content: CmsPageContent } | null>(null);
  const [language, setLanguage] = React.useState<"ar" | "en">("ar");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let active = true;
    fetch(`/api/pages/public/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 404 ? "Page not found" : `Page request failed (${response.status})`);
        return response.json() as Promise<{ content: CmsPageContent }>;
      })
      .then((result) => { if (active) setPage(result); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Page could not be loaded");
      });
    return () => { active = false; };
  }, [slug]);

  if (error) return <main className="grid min-h-screen place-items-center bg-[#090b0e] p-6 text-white"><p role="alert">{error}</p></main>;
  if (!page) return <main className="grid min-h-screen place-items-center bg-[#090b0e] text-white">Loading…</main>;
  return <CmsPageRenderer content={page.content} lang={language} onToggleLanguage={() => setLanguage((current) => current === "ar" ? "en" : "ar")} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/courses" component={CoursesPage} />
      <Route path="/courses/:id" component={CourseDetailPage} />
      <Route path="/store" component={StorePage} />
      <Route path="/store/products" component={StorePage} />
      <Route path="/store/collections" component={StorePage} />
      <Route path="/store/cart" component={CheckoutPage} />
      <Route path="/store/size-guide" component={SizeGuidePage} />
      <Route path="/store/orders" component={CheckoutPage} />
      <Route path="/store/orders/:id" component={CheckoutPage} />
      <Route path="/store/:id" component={ProductDetailPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={LoginPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/pages/:slug" component={PublicPageRoute} />
      <Route path="/athletes" component={AthletesPage} />
      <Route path="/athletes/:slug" component={AthleteProfilePage} />
      <Route path="/profile/edit">{() => <UserGuard><AthleteProfileEditor /></UserGuard>}</Route>
      <Route path="/coaches" component={PublicCoachesPage} />
      <Route path="/news/:slug" component={NewsArticlePage} />
      <Route path="/news" component={NewsroomPage} />

      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin">{() => <AdminGuard><AdminDashboard /></AdminGuard>}</Route>
      <Route path="/admin/courses">{() => <AdminGuard><AdminCoursesList /></AdminGuard>}</Route>
      <Route path="/admin/courses/new">{() => <AdminGuard><CourseForm /></AdminGuard>}</Route>
      <Route path="/admin/courses/:id/edit">{() => <AdminGuard><CourseForm /></AdminGuard>}</Route>
      <Route path="/admin/products">{() => <AdminGuard><AdminProductsList /></AdminGuard>}</Route>
      <Route path="/admin/products/new">{() => <AdminGuard><ProductForm /></AdminGuard>}</Route>
      <Route path="/admin/products/:id/edit">{() => <AdminGuard><ProductForm /></AdminGuard>}</Route>
      <Route path="/admin/enrollments">{() => <AdminGuard><AdminEnrollmentsList /></AdminGuard>}</Route>
      <Route path="/admin/orders">{() => <AdminGuard><AdminOrdersList /></AdminGuard>}</Route>
      <Route path="/admin/categories">{() => <AdminGuard><AdminCategoriesList /></AdminGuard>}</Route>
      <Route path="/admin/crm">{() => <AdminGuard><AdminCRMPage /></AdminGuard>}</Route>
      <Route path="/admin/crm/:id">{() => <AdminGuard><CustomerDetailPage /></AdminGuard>}</Route>
      <Route path="/admin/users">{() => <AdminGuard><AdminPermissionGuard permission="users:read"><AdminUsersPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/players">{() => <AdminGuard><AdminPermissionGuard permission="players:read"><MembersPage playerOnly /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/coaches">{() => <AdminGuard><AdminPermissionGuard permission="coaches:read"><CoachesPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/athlete-profiles">{() => <AdminGuard><AdminPermissionGuard permission="athletes:read"><ProfileManagementPage kind="athletes" /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/coach-profiles">{() => <AdminGuard><AdminPermissionGuard permission="coaches:read"><ProfileManagementPage kind="coaches" /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/news">{() => <AdminGuard><AdminPermissionGuard permission="news:read"><NewsManagementPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/control-room">{() => <AdminGuard><AdminPermissionGuard permission="control:read"><ControlRoomPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/settings">{() => <AdminGuard><SiteSettingsPage /></AdminGuard>}</Route>
      <Route path="/admin/website">{() => <AdminGuard><AdminPermissionGuard permission="website:read"><WebsiteEditorPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/media">{() => <AdminGuard><AdminPermissionGuard permission="media:read"><MediaLibraryPage /></AdminPermissionGuard></AdminGuard>}</Route>
      <Route path="/admin/store/settings">{() => <AdminGuard><AdminStoreSettingsPage /></AdminGuard>}</Route>
      <Route path="/admin/gym">{() => <AdminGuard><AdminClassesPage /></AdminGuard>}</Route>
      <Route path="/admin/attendance/:classId">{() => <AdminGuard><AttendancePage /></AdminGuard>}</Route>
      <Route path="/admin/members">{() => <AdminGuard><MembersPage /></AdminGuard>}</Route>
      <Route path="/admin/reports">{() => <AdminGuard><ReportsPage /></AdminGuard>}</Route>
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

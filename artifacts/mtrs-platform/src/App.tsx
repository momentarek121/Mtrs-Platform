import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart";

// Public Pages
import { LandingPage } from "@/pages/LandingPage";
import { CoursesPage } from "@/pages/CoursesPage";
import { CourseDetailPage } from "@/pages/CourseDetailPage";
import { StorePage } from "@/pages/StorePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";

// Admin Pages
import { AdminDashboard } from "@/pages/admin/Dashboard";
import { AdminCoursesList } from "@/pages/admin/courses/CoursesList";
import { CourseForm } from "@/pages/admin/courses/CourseForm";
import { AdminProductsList } from "@/pages/admin/products/ProductsList";
import { ProductForm } from "@/pages/admin/products/ProductForm";
import { AdminEnrollmentsList } from "@/pages/admin/enrollments/EnrollmentsList";
import { AdminOrdersList } from "@/pages/admin/orders/OrdersList";
import { AdminCategoriesList } from "@/pages/admin/categories/CategoriesList";

import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/courses" component={CoursesPage} />
      <Route path="/courses/:id" component={CourseDetailPage} />
      <Route path="/store" component={StorePage} />
      <Route path="/store/:id" component={ProductDetailPage} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/courses" component={AdminCoursesList} />
      <Route path="/admin/courses/new" component={CourseForm} />
      <Route path="/admin/courses/:id/edit" component={CourseForm} />
      <Route path="/admin/products" component={AdminProductsList} />
      <Route path="/admin/products/new" component={ProductForm} />
      <Route path="/admin/products/:id/edit" component={ProductForm} />
      <Route path="/admin/enrollments" component={AdminEnrollmentsList} />
      <Route path="/admin/orders" component={AdminOrdersList} />
      <Route path="/admin/categories" component={AdminCategoriesList} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;

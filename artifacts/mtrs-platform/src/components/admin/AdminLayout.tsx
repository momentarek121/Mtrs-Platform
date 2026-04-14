import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, BookOpen, ShoppingBag, Users, ShoppingCart, List, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const sidebarLinks = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: BookOpen, label: "Courses", href: "/admin/courses" },
  { icon: List, label: "Categories", href: "/admin/categories" },
  { icon: Users, label: "Enrollments", href: "/admin/enrollments" },
  { icon: ShoppingBag, label: "Products", href: "/admin/products" },
  { icon: ShoppingCart, label: "Orders", href: "/admin/orders" },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col h-[100dvh] sticky top-0">
        <div className="h-20 border-b border-border flex items-center px-6">
          <Link href="/" className="text-2xl font-black tracking-tighter uppercase text-foreground">
            MTRS<span className="text-primary">.</span> <span className="text-muted-foreground text-sm">ADMIN</span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4">
          <nav className="space-y-2">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location === link.href || (location.startsWith(link.href + '/') && link.href !== '/admin');
              return (
                <Link key={link.href} href={link.href}>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold uppercase tracking-wider text-sm transition-colors ${
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}>
                    <Icon size={18} />
                    {link.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="p-4 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" asChild>
            <Link href="/">
              <LogOut className="mr-2 h-4 w-4" />
              Exit Admin
            </Link>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-border bg-card flex items-center px-8 md:hidden">
          <Link href="/admin" className="text-xl font-black tracking-tighter uppercase">
            MTRS<span className="text-primary">.</span> ADMIN
          </Link>
        </header>
        <div className="flex-1 p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

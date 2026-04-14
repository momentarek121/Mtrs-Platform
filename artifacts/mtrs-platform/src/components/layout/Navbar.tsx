import React from "react";
import { Link } from "wouter";
import { useCart } from "@/lib/cart";
import { ShoppingCart, Menu, X, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = React.useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 transition-all duration-300">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center transform transition-transform group-hover:rotate-12">
            <Dumbbell className="text-primary-foreground" size={24} />
          </div>
          <span className="text-2xl font-black tracking-tighter uppercase text-foreground">
            MTRS<span className="text-primary">.</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/courses" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors" data-testid="link-courses">
            Courses
          </Link>
          <Link href="/store" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors" data-testid="link-store">
            Store
          </Link>
          <Link href="/admin" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors" data-testid="link-admin">
            Admin
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/store" className="relative group p-2" data-testid="link-cart">
            <ShoppingCart className="text-foreground group-hover:text-primary transition-colors" size={24} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-background transform translate-x-1 -translate-y-1">
                {totalItems}
              </span>
            )}
          </Link>
          <Button variant="default" size="lg" className="font-bold uppercase tracking-wider hidden lg:flex" data-testid="button-join">
            Join Elite
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-4">
          <Link href="/store" className="relative p-2" data-testid="link-cart-mobile">
            <ShoppingCart className="text-foreground" size={24} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-background transform translate-x-1 -translate-y-1">
                {totalItems}
              </span>
            )}
          </Link>
          <button onClick={toggleMenu} className="text-foreground p-2" data-testid="button-menu-toggle">
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden absolute top-20 left-0 right-0 bg-background/95 backdrop-blur-md border-b border-border/50 p-4 flex flex-col gap-4 animate-in slide-in-from-top-2">
          <Link href="/courses" className="text-lg font-bold uppercase tracking-wider text-foreground p-2 hover:bg-muted rounded" onClick={() => setIsOpen(false)}>
            Courses
          </Link>
          <Link href="/store" className="text-lg font-bold uppercase tracking-wider text-foreground p-2 hover:bg-muted rounded" onClick={() => setIsOpen(false)}>
            Store
          </Link>
          <Link href="/admin" className="text-lg font-bold uppercase tracking-wider text-foreground p-2 hover:bg-muted rounded" onClick={() => setIsOpen(false)}>
            Admin
          </Link>
          <Button variant="default" size="lg" className="w-full font-bold uppercase tracking-wider mt-4">
            Join Elite
          </Button>
        </div>
      )}
    </nav>
  );
}

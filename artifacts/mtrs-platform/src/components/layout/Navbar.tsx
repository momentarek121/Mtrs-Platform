import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { useCart } from "@/lib/cart";
import { ShoppingCart, Menu, X } from "lucide-react";
import { CartDrawer } from "@/components/ui/CartDrawer";

export function Navbar() {
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 ${
          scrolled ? "shadow-md" : "border-b border-gray-100"
        }`}
        data-testid="navbar"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" data-testid="link-home" className="flex items-center gap-0">
              <span className="text-2xl md:text-3xl font-black tracking-tight text-[#101828] uppercase">MTRS</span>
              <span className="text-2xl md:text-3xl font-black text-[#E7000B]">.</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors" data-testid="link-home-nav">
                Home
              </Link>
              <Link href="/courses" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors" data-testid="link-courses">
                Programs
              </Link>
              <Link href="/store" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors" data-testid="link-store">
                Shop
              </Link>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2"
                data-testid="link-cart"
                aria-label="Open cart"
              >
                <ShoppingCart size={22} className="text-[#101828] hover:text-[#E7000B] transition-colors" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-[#E7000B] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1">
                    {totalItems}
                  </span>
                )}
              </button>
              <Link
                href="/courses"
                className="bg-[#E7000B] text-white px-6 py-2.5 text-sm font-bold uppercase tracking-wide hover:bg-[#c5000a] transition-colors rounded-lg"
                data-testid="button-join"
              >
                Join Now
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="md:hidden flex items-center gap-3">
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2"
                data-testid="link-cart-mobile"
                aria-label="Open cart"
              >
                <ShoppingCart size={22} className="text-[#101828]" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-[#E7000B] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-[#101828]"
                data-testid="button-menu-toggle"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-6 flex flex-col gap-4 shadow-lg">
            <Link href="/" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
              Home
            </Link>
            <Link href="/courses" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
              Programs
            </Link>
            <Link href="/store" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
              Shop
            </Link>
            <Link
              href="/courses"
              className="mt-2 bg-[#E7000B] text-white py-3 text-center font-bold uppercase tracking-wide rounded-lg"
              onClick={() => setIsOpen(false)}
            >
              Join Now
            </Link>
          </div>
        )}
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

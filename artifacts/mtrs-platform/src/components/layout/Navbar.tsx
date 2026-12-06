import React from "react";
import { Link } from "wouter";
import { useCart } from "@/lib/cart";
import { useUserAuth } from "@/lib/user-auth";
import { ShoppingCart, Menu, X, LogIn, User, FilePenLine } from "lucide-react";

export function Navbar() {
  const { totalItems, openCart } = useCart();
  const { user } = useUserAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 ${
        scrolled ? "shadow-md" : "border-b border-gray-100"
      }`}
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" data-testid="link-home" className="flex items-center gap-2">
            <img src="/images/mtr-wolf-emblem.png" alt="MTR" className="w-9 h-9 rounded-lg object-contain invert mix-blend-multiply" />
            <div className="flex flex-col leading-none">
              <span className="text-base font-black tracking-tight text-[#101828] uppercase leading-none">MTR</span>
              <span className="text-[10px] font-black text-[#E7000B] uppercase tracking-[0.2em] leading-none">Store</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors" data-testid="link-home-nav">الرئيسية</Link>
            <Link href="/courses" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors">الكورسات</Link>
            <Link href="/athletes" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors">اللاعبون</Link>
            <Link href="/coaches" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors">المدربون</Link>
            <Link href="/news" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors">الأخبار</Link>
            <Link href="/store" className="text-sm font-semibold text-[#101828] hover:text-[#E7000B] transition-colors" data-testid="link-store">المتجر</Link>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href="/profile/edit"
                  className="flex items-center gap-2 text-sm font-bold text-[#101828] hover:text-[#E7000B] transition-colors"
                >
                  <FilePenLine size={15} />
                  تعديل ملفي
                </Link>
                <Link
                  href="/courses"
                  className="flex items-center gap-2 text-sm font-bold text-[#101828] hover:text-[#E7000B] transition-colors border border-gray-200 hover:border-[#E7000B]/40 rounded-full px-4 py-2"
                >
                  <User size={15} />
                  {user.name.split(" ")[0]}
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 bg-[#E7000B] hover:bg-red-700 text-white text-sm font-black rounded-full px-5 py-2 transition-all shadow-md shadow-[#E7000B]/20 active:scale-95"
              >
                <LogIn size={15} />
                تسجيل الدخول
              </Link>
            )}
            <button
              onClick={openCart}
              className="relative p-2 hover:text-[#E7000B] transition-colors"
              data-testid="link-cart"
              aria-label="فتح سلة التسوق"
            >
              <ShoppingCart size={22} className="text-[#101828] hover:text-[#E7000B] transition-colors" />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 bg-[#E7000B] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1 animate-bounce-once">
                  {totalItems}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={openCart}
              className="relative p-2"
              data-testid="link-cart-mobile"
              aria-label="فتح سلة التسوق"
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

      <nav dir="rtl" className="md:hidden flex items-center gap-5 overflow-x-auto border-t border-gray-100 px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="روابط الموقع">
        {[
          ["/athletes", "اللاعبون"],
          ["/coaches", "المدربون"],
          ["/news", "الأخبار"],
          ["/courses", "الكورسات"],
          ["/store", "المتجر"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="shrink-0 text-xs font-bold text-[#101828] transition-colors hover:text-[#E7000B]"
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-6 flex flex-col gap-4 shadow-lg">
          <Link href="/" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            الرئيسية
          </Link>
          <Link href="/courses" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            الكورسات
          </Link>
          <Link href="/athletes" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            اللاعبون
          </Link>
          <Link href="/coaches" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            المدربون
          </Link>
          <Link href="/news" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            الأخبار
          </Link>
          <Link href="/store" className="text-base font-semibold text-[#101828] py-2 border-b border-gray-100" onClick={() => setIsOpen(false)}>
            المتجر
          </Link>
          <button
            onClick={() => { openCart(); setIsOpen(false); }}
            className="flex items-center gap-2 text-base font-semibold text-[#101828] py-2 border-b border-gray-100"
          >
            <ShoppingCart size={18} />
            سلة التسوق
            {totalItems > 0 && (
              <span className="bg-[#E7000B] text-white text-xs font-bold px-2 py-0.5 rounded-full">{totalItems}</span>
            )}
          </button>
          {user ? (
            <>
              <Link
                href="/profile/edit"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 text-base font-semibold text-[#101828] py-2"
              >
                <FilePenLine size={18} />
                تعديل ملفي
              </Link>
              <Link
                href="/courses"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 text-base font-semibold text-[#101828] py-2"
              >
                <User size={18} />
                {user.name}
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 bg-[#E7000B] text-white text-base font-black rounded-2xl py-3 mt-1 shadow-md"
            >
              <LogIn size={18} />
              تسجيل الدخول
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}

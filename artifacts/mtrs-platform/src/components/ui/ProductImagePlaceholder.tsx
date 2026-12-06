import { PackageSearch } from "lucide-react";

interface ProductImagePlaceholderProps {
  className?: string;
}

export function ProductImagePlaceholder({ className = "" }: ProductImagePlaceholderProps) {
  return (
    <div
      role="img"
      aria-label="صورة المنتج غير متاحة بعد"
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-[#111419] text-center text-sm font-bold text-white/55 ${className}`}
    >
      <img src="/images/mtr-wolf-emblem.png" alt="" className="h-16 w-16 object-contain opacity-60" />
      <span className="flex items-center gap-2">
        <PackageSearch size={18} aria-hidden="true" />
        صورة المنتج غير متاحة بعد
      </span>
    </div>
  );
}

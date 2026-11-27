"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

/** Always-visible order button: bottom bar on phones, floating pill on desktop. Hidden on the order page itself. */
export default function FloatingOrder() {
    const { language } = useLanguage();
    const pathname = usePathname();
    if (pathname?.startsWith("/siparis")) return null;
    const label = language === "EN" ? "Order Now" : "Sipariş Ver";
    return (
        <Link
            href="/siparis"
            aria-label={label}
            className="fg-order fixed z-40 flex items-center justify-center gap-3 bg-primary font-extrabold text-white shadow-[0_14px_40px_-10px_rgba(177,51,41,.8)] transition-transform hover:scale-105 max-md:inset-x-3 max-md:bottom-[max(12px,env(safe-area-inset-bottom))] max-md:h-14 max-md:rounded-2xl md:bottom-8 md:right-8 md:h-14 md:rounded-full md:px-8"
        >
            <span className="fg-pulse !bg-white before:hidden" />
            <span className="text-base tracking-wide">{label}</span>
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </Link>
    );
}

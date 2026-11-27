"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Zero-dependency motion helpers: only transform/opacity, IntersectionObserver, rAF. All no-op with reduced motion. */
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Fades/slides children in once when scrolled into view. */
export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "section" | "h2" | "p" }) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || reduced() || !("IntersectionObserver" in window)) { setShown(true); return; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { setShown(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    const T = Tag as "div";
    return (
        <T ref={ref} className={`fg-reveal ${shown ? "is-in" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
            {children}
        </T>
    );
}

/** 3D tilt + moving glare following the pointer (desktop only). */
export function Tilt({ children, className = "", max = 9 }: { children: ReactNode; className?: string; max?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const raf = useRef(0);
    const enabled = useRef(false);
    useEffect(() => { enabled.current = !reduced() && finePointer(); }, []);

    const move = (e: React.PointerEvent) => {
        if (!enabled.current) return;
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(() => {
            el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
            el.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
            el.style.setProperty("--gx", `${x * 100}%`);
            el.style.setProperty("--gy", `${y * 100}%`);
        });
    };
    const leave = () => {
        const el = ref.current; if (!el) return;
        cancelAnimationFrame(raf.current);
        el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
    };
    return (
        <div className="fg-tilt-wrap">
            <div ref={ref} className={`fg-tilt ${className}`} onPointerMove={move} onPointerLeave={leave}>
                {children}
                <span className="fg-glare" aria-hidden />
            </div>
        </div>
    );
}

/** Pointer-driven depth parallax for hero layers (children with data-depth). */
export function ParallaxStage({ children, className = "" }: { children: ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || reduced() || !finePointer()) return;
        let raf = 0;
        const on = (e: PointerEvent) => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                el.style.setProperty("--px", `${((e.clientX - r.left) / r.width - 0.5).toFixed(3)}`);
                el.style.setProperty("--py", `${((e.clientY - r.top) / r.height - 0.5).toFixed(3)}`);
            });
        };
        el.addEventListener("pointermove", on);
        return () => { el.removeEventListener("pointermove", on); cancelAnimationFrame(raf); };
    }, []);
    return <div ref={ref} className={`fg-stage ${className}`}>{children}</div>;
}

/** Writes --p (0..1) = how far the element has travelled through the viewport. Only listens while on screen. */
export function ScrollProgress({ children, className = "" }: { children: ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || reduced()) return;
        let raf = 0, on = false;
        const update = () => {
            const r = el.getBoundingClientRect(), vh = window.innerHeight;
            const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
            el.style.setProperty("--p", p.toFixed(3));
        };
        const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting && !on) { on = true; window.addEventListener("scroll", onScroll, { passive: true }); update(); }
            else if (!e.isIntersecting && on) { on = false; window.removeEventListener("scroll", onScroll); }
        });
        io.observe(el);
        return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    }, []);
    return <div ref={ref} className={className} style={{ "--p": 0 } as CSSProperties}>{children}</div>;
}

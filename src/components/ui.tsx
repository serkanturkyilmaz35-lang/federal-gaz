"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";

/** Technical dark page header: blueprint grid, mono breadcrumb label, big type, accent rule. */
export function PageHero({ title, subtitle, crumb, home }: { title: ReactNode; subtitle?: ReactNode; crumb?: string; home?: string }) {
    return (
        <section className="fg-hero relative overflow-hidden bg-secondary py-16 text-white md:py-24">
            <div className="fg-grid" aria-hidden />
            <div className="fg-glow" aria-hidden />
            <div className="relative mx-auto max-w-7xl px-4">
                <Reveal>
                    <p className="fg-mono mb-5 flex items-center gap-3">
                        <span className="fg-dot" />
                        {home && <><Link href="/" className="hover:text-accent">{home}</Link><span className="opacity-40">/</span></>}
                        <span className="text-accent">{crumb ?? "Federal Gaz"}</span>
                    </p>
                </Reveal>
                <Reveal delay={100}><h1 className="max-w-4xl text-4xl font-black leading-[1.05] tracking-[-0.035em] md:text-6xl">{title}</h1></Reveal>
                {subtitle && <Reveal delay={200}><p className="mt-5 max-w-2xl text-lg text-white/70">{subtitle}</p></Reveal>}
                <span className="fg-rule" />
            </div>
        </section>
    );
}

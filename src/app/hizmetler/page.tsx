"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { Reveal, Tilt } from "@/components/motion";
import { useLanguage } from "@/context/LanguageContext";
import { parseIcon } from "@/utils/iconUtils";

const translations = {
    TR: {
        title: "Hizmetlerimiz",
        subtitle: "Endüstriyel gaz ihtiyaçlarınız için kapsamlı çözümler sunuyoruz.",
        home: "Ana Sayfa"
    },
    EN: {
        title: "Our Services",
        subtitle: "We offer comprehensive solutions for your industrial gas needs.",
        home: "Home"
    }
};

export default function HizmetlerPage() {
    const { language } = useLanguage();
    const t = translations[language];
    const [services, setServices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await fetch('/api/dashboard/services');
                if (res.ok) {
                    const data = await res.json();
                    setServices(data.services || []);
                }
            } catch (error) {
                console.error('Failed to fetch services:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    return (
        <>
            <PageHero title={t.title} subtitle={t.subtitle} crumb={t.title} home={t.home} />

            <section className="bg-background-light py-16 dark:bg-background-dark sm:py-24">
                <div className="mx-auto max-w-7xl px-4">
                    {loading ? (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {services.filter(s => s.isActive).map((service, idx) => {
                                const { name: iconName, color: iconColor } = parseIcon(service.icon);
                                return (
                                    <Reveal key={service.id} delay={(idx % 3) * 100}>
                                    <Tilt className="fg-panel fg-panel-light">
                                    <Link
                                        href={`/hizmetler/${service.slug}`}
                                        className="group flex h-full flex-col p-8"
                                    >
                                        <span className="fg-mono fg-index">{String(idx + 1).padStart(2, "0")}</span>
                                        <div className="fg-ico mb-6 size-16">
                                            <span
                                                className="material-symbols-outlined text-4xl"
                                            >
                                                {iconName}
                                            </span>
                                        </div>
                                        <h3 className="mb-3 text-xl font-bold text-secondary dark:text-white transition-colors group-hover:text-primary">
                                            {language === 'TR' ? service.titleTR : service.titleEN}
                                        </h3>
                                        <p className="mb-6 text-base text-secondary/70 dark:text-gray-400">
                                            {language === 'TR' ? service.descTR : service.descEN}
                                        </p>
                                    </Link>
                                    </Tilt>
                                    </Reveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section >
        </>
    );
}

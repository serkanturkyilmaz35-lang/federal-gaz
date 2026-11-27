"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { Reveal, Tilt, ParallaxStage } from "@/components/motion";
import { usePageContent, getSectionValue } from "@/hooks/usePageContent";

const translations = {
    TR: {
        heroTitle: "Üretiminize Güç Katan Endüstriyel Gaz Çözümleri",
        heroDesc: "Endüstriyel gaz ihtiyaçlarınız için yenilikçi, sürdürülebilir ve kaliteli hizmetler sunuyoruz.",
        orderBtn: "Sipariş Ver",
        announcement: "Önemli Duyuru: Federal Gaz sipariş ve destek talepleriniz için 7/24 iletişim e-posta adresimiz federal.gaz@hotmail.com",
        aboutTitle: "Federal Gaz Hakkında",
        aboutDesc: "Federal Gaz, endüstriyel gaz sektöründe uzun yıllara dayanan tecrübesiyle, müşterilerine güvenilir ve yüksek kaliteli çözümler sunmaktadır. Misyonumuz, yenilikçi teknolojileri kullanarak sürdürülebilir ve verimli enerji kaynakları sağlamak, vizyonumuz ise sektörde lider bir marka olmaktır.",
        moreInfo: "Daha Fazla Bilgi →",
        bestSellers: "Ürün Yelpazemiz",
        featuredServices: "Öne Çıkan Hizmetlerimiz",
        servicesDesc: "Geniş hizmet yelpazemizle endüstrinizin tüm gaz ihtiyaçlarına profesyonel çözümler sunuyoruz.",
        allServices: "Tüm Hizmetleri Gör",
    },
    EN: {
        heroTitle: "Industrial Gas Solutions Powering Your Production",
        heroDesc: "We provide innovative, sustainable, and high-quality services for your industrial gas needs.",
        orderBtn: "Order Now",
        announcement: "Important Announcement: Our 24/7 contact email for your order and support requests is federal.gaz@hotmail.com",
        aboutTitle: "About Federal Gaz",
        aboutDesc: "With years of experience in the industrial gas sector, Federal Gaz provides reliable and high-quality solutions to its customers. Our mission is to provide sustainable and efficient energy sources using innovative technologies, and our vision is to be a leading brand in the sector.",
        moreInfo: "More Info →",
        bestSellers: "Our Products",
        featuredServices: "Featured Services",
        servicesDesc: "We offer professional solutions for all your industrial gas needs with our wide range of services.",
        allServices: "View All Services",
    }
};

// Ürün listesi - Profesyonel gaz tüpü görselleri
const defaultProducts = [
    { title: "Medikal Oksijen", image: "/gallery/medikal-oksijen.webp" },
    { title: "Endüstriyel Oksijen", image: "/gallery/endustriyel-oksijen.webp" },
    { title: "Azot (N₂)", image: "/gallery/azot.webp" },
    { title: "Argon (Ar)", image: "/gallery/argon.webp" },
    { title: "Karbondioksit (CO₂)", image: "/gallery/karbondioksit.webp" },
    { title: "Asetilen", image: "/gallery/asetilen.webp" },
    { title: "Propan", image: "/gallery/propan.webp" },
    { title: "Helyum (He)", image: "/gallery/helyum.webp" },
];

// Hizmetler
const defaultServices = {
    TR: [
        {
            title: "Medikal Gazlar",
            description: "Hastaneler ve sağlık kuruluşları için yüksek saflıkta medikal oksijen, azot protoksit ve özel gaz karışımları.",
            image: "/products/medikal-gazlar-custom.jpg",
            link: "/hizmetler/medikal-gazlar"
        },
        {
            title: "Kaynak Gazları",
            description: "Metal işleme ve kaynak uygulamaları için asetilen, argon ve özel karışım gazlar.",
            image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=300&fit=crop",
            link: "/hizmetler/kaynak-gazlari"
        },
        {
            title: "Gıda Gazları",
            description: "Yiyecek ve içecek sektörü için CO₂, azot ve MAP gazları ile güvenli çözümler.",
            image: "/products/gida-gazlari-custom.jpg",
            link: "/hizmetler/gida-gazlari"
        }
    ],
    EN: [
        {
            title: "Medical Gases",
            description: "High-purity medical oxygen, nitrous oxide and special gas mixtures for hospitals and healthcare facilities.",
            image: "/products/medikal-gazlar-custom.jpg",
            link: "/hizmetler/medikal-gazlar"
        },
        {
            title: "Welding Gases",
            description: "Acetylene, argon and special mixture gases for metal processing and welding applications.",
            image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=300&fit=crop",
            link: "/hizmetler/kaynak-gazlari"
        },
        {
            title: "Food Gases",
            description: "Safe solutions with CO₂, nitrogen and MAP gases for the food and beverage sector.",
            image: "/products/gida-gazlari-custom.jpg",
            link: "/hizmetler/gida-gazlari"
        }
    ]
};

export default function HomePage() {
    const { language } = useLanguage();
    const { settings } = useSettings();
    const [currentSlide, setCurrentSlide] = useState(0);
    const t = translations[language];

    // CMS content integration
    const { content: cmsContent, loading: cmsLoading } = usePageContent('/', language);

    // Get CMS content with fallbacks to hardcoded translations
    const heroTitle = getSectionValue(cmsContent, 'hero', 'title', t.heroTitle) as string;
    const heroDesc = getSectionValue(cmsContent, 'hero', 'description', t.heroDesc) as string;
    const heroButtonText = getSectionValue(cmsContent, 'hero', 'buttonText', t.orderBtn) as string;
    const heroImages = getSectionValue(cmsContent, 'hero', 'images', [
        "/hero/industrial-cylinders-1.webp",
        "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=1920&h=1080&fit=crop",
        "https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?w=1920&h=1080&fit=crop",
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&h=1080&fit=crop",
        "/hero/industrial-cylinders-2.webp",
    ]) as string[];

    const marqueeText = getSectionValue(cmsContent, 'marquee', 'text',
        language === 'EN' ? t.announcement : (settings.homepage_marquee_text || t.announcement)
    ) as string;

    const aboutTitle = getSectionValue(cmsContent, 'about', 'title', t.aboutTitle) as string;
    const aboutDesc = getSectionValue(cmsContent, 'about', 'description', t.aboutDesc) as string;
    const aboutLinkText = getSectionValue(cmsContent, 'about', 'linkText', t.moreInfo) as string;

    const productsTitle = getSectionValue(cmsContent, 'products', 'title', t.bestSellers) as string;
    const products = getSectionValue(cmsContent, 'products', 'items', defaultProducts) as Array<{ title: string; image: string }>;

    const servicesTitle = getSectionValue(cmsContent, 'services', 'title', t.featuredServices) as string;
    const servicesDesc = getSectionValue(cmsContent, 'services', 'description', t.servicesDesc) as string;
    const servicesButtonText = getSectionValue(cmsContent, 'services', 'buttonText', t.allServices) as string;
    const servicesItems = getSectionValue(cmsContent, 'services', 'items', defaultServices[language]) as Array<{ title: string; description: string; image: string; link: string }>;

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Only download the visible slide and the next one; the rest load as the slider advances.
    const [shownSlides, setShownSlides] = useState<number[]>([0]);
    useEffect(() => {
        const next = (currentSlide + 1) % heroImages.length;
        setShownSlides((prev) => Array.from(new Set([...prev, currentSlide, next])));
    }, [currentSlide, heroImages.length]);

    // Unsplash serves webp/avif and lower quality on request: ~60-70% smaller, same look at 1600px.
    const optimizeHero = (src: string) =>
        src.includes("images.unsplash.com") && !src.includes("auto=")
            ? src.replace(/w=\d+/, "w=1600").replace(/&h=\d+/, "") + "&auto=format&q=75"
            : src;

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
    };

    return (
        <>
            {/* Announcement Ticker */}
            <div className="overflow-hidden bg-accent py-2">
                <div className="animate-marquee whitespace-nowrap">
                    <span className="mx-4 text-sm font-bold text-secondary">{marqueeText}</span>
                    <span className="mx-4 text-sm font-bold text-secondary">{marqueeText}</span>
                    <span className="mx-4 text-sm font-bold text-secondary">{marqueeText}</span>
                    <span className="mx-4 text-sm font-bold text-secondary">{marqueeText}</span>
                </div>
            </div>

            {/* Hero Section with Slider */}
            <section className="relative">
                <div className="relative min-h-[560px] overflow-hidden">
                    {heroImages.map((image, index) => (
                        <div
                            key={index}
                            className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100 fg-kb' : 'opacity-0'}`}
                            style={{
                                backgroundImage: shownSlides.includes(index)
                                    ? `linear-gradient(rgba(41, 40, 40, 0.4) 0%, rgba(41, 40, 40, 0.6) 100%), url("${optimizeHero(image)}")`
                                    : "none",
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                backgroundRepeat: 'no-repeat',
                            }}
                        />
                    ))}

                    <ParallaxStage className="relative z-10 flex min-h-[560px] flex-col items-center justify-center gap-6 p-4 text-center">
                        <span className="fg-orb fg-layer hidden md:block" style={{ width: 120, height: 120, left: '9%', top: '16%', '--dx': '-40px', '--t': '8s' } as React.CSSProperties} aria-hidden />
                        <span className="fg-orb fg-layer hidden md:block" style={{ width: 64, height: 64, right: '14%', top: '24%', '--dx': '60px', '--t': '6s', '--dl': '-2s' } as React.CSSProperties} aria-hidden />
                        <span className="fg-orb fg-layer hidden md:block" style={{ width: 92, height: 92, right: '22%', bottom: '14%', '--dx': '-24px', '--t': '9s', '--dl': '-4s' } as React.CSSProperties} aria-hidden />
                        <span className="fg-orb fg-layer" style={{ width: 40, height: 40, left: '14%', bottom: '22%', '--dx': '28px', '--t': '7s', '--dl': '-1s' } as React.CSSProperties} aria-hidden />
                        <div className="fg-layer flex max-w-3xl flex-col gap-4" style={{ '--dx': '14px' } as React.CSSProperties}>
                            <Reveal><h1 className="text-4xl font-black leading-tight tracking-[-0.033em] text-white [text-shadow:0_4px_30px_rgba(0,0,0,.35)] md:text-6xl">{heroTitle}</h1></Reveal>
                            <Reveal delay={150}><h2 className="text-base font-normal leading-normal text-white md:text-lg">{heroDesc}</h2></Reveal>
                        </div>
                        <Reveal delay={300}><div className="mt-4 flex flex-wrap justify-center gap-4">
                            <Link href="/siparis" className="fg-btn flex h-12 min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-6 text-base font-bold leading-normal tracking-[0.015em] text-white transition-transform hover:scale-105 hover:bg-primary/90">
                                <span className="truncate">{heroButtonText}</span>
                            </Link>
                        </div></Reveal>
                    </ParallaxStage>

                    {/* Slider Controls - Mobile: Bottom aligned, Desktop: Center aligned */}
                    <button
                        onClick={prevSlide}
                        className="absolute left-4 bottom-20 md:top-1/2 md:bottom-auto z-20 -translate-y-1/2 rounded-full bg-white/30 p-2 md:p-3 text-white backdrop-blur-sm transition-all hover:bg-white/50 focus:outline-none"
                    >
                        <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        onClick={nextSlide}
                        className="absolute right-4 bottom-20 md:top-1/2 md:bottom-auto z-20 -translate-y-1/2 rounded-full bg-white/30 p-2 md:p-3 text-white backdrop-blur-sm transition-all hover:bg-white/50 focus:outline-none"
                    >
                        <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    {/* Slider Indicators */}
                    <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                        {heroImages.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                className={`h-2 w-2 rounded-full transition-all focus:outline-none ${index === currentSlide ? 'w-8 bg-white' : 'bg-white/50'}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* About Us Section */}
            <section className="bg-background-light py-16 dark:bg-background-dark sm:py-24">
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal className="mx-auto max-w-3xl text-center">
                        <h2 className="text-3xl font-bold leading-tight tracking-[-0.015em] text-secondary dark:text-white sm:text-4xl">{aboutTitle}</h2>
                        <span className="fg-underline" />
                        <p className="mt-6 text-lg font-normal leading-relaxed text-secondary/80 dark:text-white/70">{aboutDesc}</p>
                        <div className="mt-8">
                            <Link href="/hakkimizda" className="font-bold text-primary hover:underline">{aboutLinkText}</Link>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Ürün Yelpazemiz - Slider */}
            <section className="py-16 dark:bg-background-dark" style={{ backgroundColor: '#ece6e4' }}>
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal className="mb-10 text-center"><h2 className="text-3xl font-bold text-secondary dark:text-white">{productsTitle}</h2><span className="fg-underline" /></Reveal>
                    <div className="relative overflow-hidden">
                        <div className="flex animate-slide-infinite gap-8">
                            {[...products, ...products].map((product, index) => (
                                <div key={index} className="w-64 flex-shrink-0"><Tilt className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                                    <div className="h-64 w-full bg-white flex items-center justify-center">
                                        <img
                                            src={product.image}
                                            alt={product.title}
                                            loading="lazy"
                                            decoding="async"
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    <div className="py-1 text-center bg-[#b13329]">
                                        <span className="text-sm font-bold text-white">{product.title}</span>
                                    </div>
                                </Tilt></div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section className="bg-secondary/5 py-16 dark:bg-white/5 sm:py-24">
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal className="mx-auto mb-12 max-w-3xl text-center">
                        <h2 className="text-3xl font-bold leading-tight tracking-[-0.015em] text-secondary dark:text-white sm:text-4xl">{servicesTitle}</h2>
                        <span className="fg-underline" />
                        <p className="mt-4 text-lg font-normal leading-relaxed text-secondary/80 dark:text-white/70">{servicesDesc}</p>
                    </Reveal>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {servicesItems.map((service, index) => (
                            <Reveal key={index} delay={index * 100}>
                                <Tilt className="overflow-hidden rounded-xl bg-background-light shadow-md dark:bg-background-dark">
                                    <Link href={service.link} className="flex flex-col">
                                        <div className="overflow-hidden"><img src={service.image} alt={service.title} loading="lazy" decoding="async" className="fg-card-img h-48 w-full object-cover" /></div>
                                        <div className="p-6 text-center">
                                            <h3 className="mb-2 text-xl font-bold text-secondary dark:text-white">{service.title}</h3>
                                            <p className="text-secondary/70 dark:text-white/60">{service.description}</p>
                                        </div>
                                    </Link>
                                </Tilt>
                            </Reveal>
                        ))}
                    </div>
                    <div className="mt-8 text-center">
                        <Link href="/hizmetler" className="fg-btn inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-white transition-transform hover:scale-105 hover:bg-primary/90">
                            <span>{servicesButtonText}</span>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </section >
        </>
    );
}

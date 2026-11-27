"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { Reveal, Tilt, ScrollProgress } from "@/components/motion";
import GasPallet from "@/components/GasPallet";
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

    const steps = language === 'EN'
        ? [
            { t: "Choose your gas", d: "Pick the gas type and cylinder you need from our product range." },
            { t: "Place your order", d: "Send your order online in a minute with the order form." },
            { t: "We prepare & deliver", d: "Our team prepares your order and delivers it to your site." },
            { t: "Ready to use", d: "Receive your cylinders ready for production." },
        ]
        : [
            { t: "Gazını seç", d: "Ürün yelpazemizden ihtiyacın olan gaz ve tüp tipini seç." },
            { t: "Siparişini ver", d: "Sipariş formuyla talebini çevrimiçi olarak hızlıca ilet." },
            { t: "Hazırlayıp teslim edelim", d: "Ekibimiz siparişini hazırlar ve adresine teslim eder." },
            { t: "Kullanıma hazır", d: "Tüplerin üretimine hazır şekilde elinde olsun." },
        ];
    const stepsTitle = language === 'EN' ? 'Simple process. Reliable results.' : 'Basit süreç. Güvenilir sonuç.';
    const eyebrowAbout = language === 'EN' ? 'About us' : 'Hakkımızda';
    const eyebrowServices = language === 'EN' ? 'Services' : 'Hizmetler';
    const eyebrowProducts = language === 'EN' ? 'Products' : 'Ürünler';
    const orderLabel = heroButtonText;

    return (
        <>
            {/* Announcement */}
            <div className="fg-announce overflow-hidden">
                <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5">
                    <span className="fg-mono flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-accent">
                        <span className="fg-pulse" />{language === 'EN' ? 'Notice' : 'Duyuru'}
                    </span>
                    <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
                        <div className="animate-marquee whitespace-nowrap">
                            <span className="mx-6 text-sm font-medium text-white/85">{marqueeText}</span>
                            <span className="mx-6 text-sm font-medium text-white/85">{marqueeText}</span>
                            <span className="mx-6 text-sm font-medium text-white/85">{marqueeText}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hero: giant headline + crane load */}
            <ScrollProgress>
                <section className="fg-gridbg relative overflow-hidden">
                    <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 md:pt-14">
                        <h1 className="fg-display relative z-10 text-center text-[clamp(44px,11vw,150px)] text-secondary">{heroTitle}</h1>
                        {/* crane load hangs from above, cable runs behind the headline */}
                        <div className="fg-lower pointer-events-none relative z-0 mx-auto -mt-2 w-[min(88vw,520px)]">
                            <div className="fg-drop relative">
                                <span className="fg-cable" aria-hidden />
                                <div className="fg-sway"><GasPallet className="w-full drop-shadow-[0_30px_26px_rgba(0,0,0,.28)]" /></div>
                            </div>
                        </div>
                        <div className="mt-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
                            <Reveal className="max-w-md"><p className="fg-mono text-secondary/80 !tracking-[.08em] !text-sm leading-relaxed">{heroDesc}</p></Reveal>
                            <Reveal delay={150}>
                                <Link href="/siparis" className="fg-btn inline-flex h-14 items-center gap-3 rounded-lg bg-primary px-8 text-lg font-extrabold text-white shadow-[0_14px_30px_-12px_rgba(177,51,41,.9)] transition-transform hover:scale-105">
                                    {orderLabel}
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14m-6-6 6 6-6 6" /></svg>
                                </Link>
                            </Reveal>
                        </div>
                    </div>
                </section>
            </ScrollProgress>

            {/* Photo band (hero images from CMS) */}
            <section className="bg-secondary">
                <div className="relative mx-auto h-[46vw] max-h-[520px] min-h-[220px] max-w-7xl overflow-hidden md:rounded-b-3xl">
                    {heroImages.map((image, index) => (
                        <div key={index} className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100 fg-kb' : 'opacity-0'}`}
                            style={{ backgroundImage: shownSlides.includes(index) ? `linear-gradient(rgba(41,40,40,.15), rgba(41,40,40,.45)), url("${optimizeHero(image)}")` : 'none' }} />
                    ))}
                    <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                        {heroImages.map((_, index) => (
                            <button key={index} aria-label={`slide ${index + 1}`} onClick={() => setCurrentSlide(index)} className={`h-2 rounded-full transition-all ${index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/50'}`} />
                        ))}
                    </div>
                    <button aria-label="prev" onClick={prevSlide} className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/25 p-3 text-white backdrop-blur-sm transition hover:bg-white/45"><svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
                    <button aria-label="next" onClick={nextSlide} className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/25 p-3 text-white backdrop-blur-sm transition hover:bg-white/45"><svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
                </div>
            </section>

            {/* About */}
            <section className="bg-[#fbf3ee] py-20 dark:bg-background-dark md:py-28">
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal>
                        <p className="fg-mono text-primary">{eyebrowAbout}</p>
                        <h2 className="fg-display mt-4 max-w-4xl text-4xl text-secondary dark:text-white md:text-7xl">{aboutTitle}</h2>
                        <p className="mt-8 max-w-3xl text-lg font-medium uppercase leading-relaxed tracking-wide text-secondary/80 dark:text-white/70">{aboutDesc}</p>
                        <Link href="/hakkimizda" className="mt-8 inline-block font-bold text-primary underline-offset-4 hover:underline">{aboutLinkText}</Link>
                    </Reveal>
                </div>
            </section>

            {/* Services on dark, crane load travelling in the middle */}
            <ScrollProgress>
                <section className="relative overflow-hidden bg-[#1c1a1a] py-20 text-white md:py-32">
                    <div className="mx-auto max-w-7xl px-4">
                        <Reveal className="mx-auto max-w-3xl text-center">
                            <p className="fg-mono text-accent">{eyebrowServices}</p>
                            <h2 className="fg-display mt-4 text-4xl md:text-6xl">{servicesTitle}</h2>
                            <p className="mt-4 text-white/70">{servicesDesc}</p>
                        </Reveal>
                        <div className="relative mt-14 grid gap-8 md:mt-20 md:grid-cols-3">
                            <div className="fg-lower pointer-events-none absolute left-1/2 top-[-6%] z-0 hidden w-[34%] -translate-x-1/2 opacity-95 md:block"><div className="fg-sway"><GasPallet className="w-full drop-shadow-[0_30px_24px_rgba(0,0,0,.5)]" /></div></div>
                            {servicesItems.map((service, index) => (
                                <Reveal key={index} delay={index * 120} className={index === 1 ? 'md:mt-72' : index === 2 ? 'md:mt-24' : ''}>
                                    <Tilt className="fg-panel relative z-10">
                                        <Link href={service.link} className="block">
                                            <div className="overflow-hidden"><img src={service.image} alt={service.title} loading="lazy" decoding="async" className="fg-card-img h-48 w-full object-cover" /></div>
                                            <div className="p-6">
                                                <span className="fg-mono mb-2 block text-accent">{String(index + 1).padStart(2, "0")}</span>
                                                <h3 className="fg-display text-3xl">{service.title}</h3>
                                                <p className="mt-3 text-white/65">{service.description}</p>
                                            </div>
                                        </Link>
                                    </Tilt>
                                </Reveal>
                            ))}
                        </div>
                        <div className="mt-14 text-center">
                            <Link href="/hizmetler" className="fg-btn inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3 font-bold transition hover:border-accent hover:text-accent">
                                {servicesButtonText}
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                            </Link>
                        </div>
                    </div>
                </section>
            </ScrollProgress>

            {/* Products */}
            <section className="bg-[#fbf3ee] py-20 dark:bg-background-dark md:py-28">
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal>
                        <p className="fg-mono text-primary">{eyebrowProducts}</p>
                        <h2 className="fg-display mt-4 text-4xl text-secondary dark:text-white md:text-7xl">{productsTitle}</h2>
                    </Reveal>
                    <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                        {products.map((product, index) => (
                            <Reveal key={index} delay={(index % 4) * 80}>
                                <Tilt className="fg-paper">
                                    <Link href="/urunler" className="block">
                                        <div className="flex aspect-square items-center justify-center rounded-t-md bg-white p-3"><img src={product.image} alt={product.title} loading="lazy" decoding="async" className="fg-card-img h-full w-full object-contain" /></div>
                                        <div className="flex items-center justify-between gap-2 border-t border-secondary/10 px-4 py-3">
                                            <h3 className="fg-display text-xl text-secondary md:text-2xl">{product.title}</h3>
                                            <span className="fg-mono shrink-0 text-primary">{String(index + 1).padStart(2, "0")}</span>
                                        </div>
                                    </Link>
                                </Tilt>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Steps */}
            <section className="fg-gridbg py-20 md:py-28">
                <div className="mx-auto max-w-7xl px-4">
                    <Reveal><h2 className="fg-display max-w-3xl text-4xl text-secondary md:text-6xl">{stepsTitle}</h2></Reveal>
                    <div className="mt-14 grid gap-8 md:grid-cols-2">
                        {steps.map((st, i) => (
                            <Reveal key={i} delay={(i % 2) * 120}>
                                <div className="fg-paper relative p-8 transition-transform duration-500 hover:rotate-0" style={{ transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)` }}>
                                    <span className="absolute right-4 top-4 h-3 w-3 bg-secondary" /><span className="absolute bottom-4 left-4 h-3 w-3 bg-primary" />
                                    <div className="fg-bignum">{String(i + 1).padStart(2, "0")}</div>
                                    <h3 className="fg-display mt-4 text-3xl text-secondary">{st.t}</h3>
                                    <p className="mt-3 max-w-md text-secondary/70">{st.d}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                    <div className="mt-14 text-center">
                        <Link href="/siparis" className="fg-btn inline-flex h-14 items-center gap-3 rounded-lg bg-primary px-10 text-lg font-extrabold text-white shadow-[0_14px_30px_-12px_rgba(177,51,41,.9)] transition-transform hover:scale-105">{orderLabel}</Link>
                    </div>
                </div>
            </section>
        </>
    );
}

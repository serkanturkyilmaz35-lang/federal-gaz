"use client";

import { PageHero } from "@/components/ui";
import { Reveal, Tilt } from "@/components/motion";
import { useLanguage } from "@/context/LanguageContext";
import { usePageContent, getSectionValue } from "@/hooks/usePageContent";

const translations = {
    TR: {
        title: "Hakkımızda",
        subtitle: "Federal Gaz olarak endüstriyel gaz sektöründe güvenilir çözümler sunuyoruz.",
        missionTitle: "Misyonumuz",
        missionDesc: "Federal Gaz, endüstriyel gaz sektöründe uzun yıllara dayanan tecrübesiyle, müşterilerine güvenilir ve yüksek kaliteli çözümler sunmaktadır. Misyonumuz, yenilikçi teknolojileri kullanarak sürdürülebilir ve verimli enerji kaynakları sağlamaktır.",
        visionTitle: "Vizyonumuz",
        visionDesc: "Vizyonumuz, endüstriyel gaz sektöründe lider bir marka olmak ve müşterilerimize en iyi hizmeti sunarak sektörde fark yaratmaktır. Sürekli gelişim ve yenilikçilik ilkelerimizle hareket ediyoruz.",
        valuesTitle: "Değerlerimiz",
        qualityTitle: "Kalite",
        qualityDesc: "En yüksek kalite standartlarında ürün ve hizmet sunuyoruz.",
        reliabilityTitle: "Güvenilirlik",
        reliabilityDesc: "Müşterilerimizin güvenini kazanmak ve korumak önceliğimizdir.",
        innovationTitle: "Yenilikçilik",
        innovationDesc: "Sürekli gelişim ve yenilikçi çözümlerle sektöre öncülük ediyoruz."
    },
    EN: {
        title: "About Us",
        subtitle: "As Federal Gaz, we provide reliable solutions in the industrial gas sector.",
        missionTitle: "Our Mission",
        missionDesc: "With years of experience in the industrial gas sector, Federal Gaz provides reliable and high-quality solutions to its customers. Our mission is to provide sustainable and efficient energy sources using innovative technologies.",
        visionTitle: "Our Vision",
        visionDesc: "Our vision is to be a leading brand in the industrial gas sector and make a difference by offering the best service to our customers. We act with principles of continuous improvement and innovation.",
        valuesTitle: "Our Values",
        qualityTitle: "Quality",
        qualityDesc: "We provide products and services at the highest quality standards.",
        reliabilityTitle: "Reliability",
        reliabilityDesc: "Winning and maintaining our customers' trust is our priority.",
        innovationTitle: "Innovation",
        innovationDesc: "We lead the sector with continuous improvement and innovative solutions."
    }
};

// Default values for dynamic items
const defaultValues = {
    TR: [
        { title: "Kalite", description: "En yüksek kalite standartlarında ürün ve hizmet sunuyoruz." },
        { title: "Güvenilirlik", description: "Müşterilerimizin güvenini kazanmak ve korumak önceliğimizdir." },
        { title: "Yenilikçilik", description: "Sürekli gelişim ve yenilikçi çözümlerle sektöre öncülük ediyoruz." }
    ],
    EN: [
        { title: "Quality", description: "We provide products and services at the highest quality standards." },
        { title: "Reliability", description: "Winning and maintaining our customers' trust is our priority." },
        { title: "Innovation", description: "We lead the sector with continuous improvement and innovative solutions." }
    ]
};

export default function HakkimizdaPage() {
    const { language } = useLanguage();
    const t = translations[language];

    // CMS content integration
    const { content: cmsContent } = usePageContent('/hakkimizda', language);

    // Get CMS content with fallbacks
    const headerTitle = getSectionValue(cmsContent, 'header', 'title', t.title) as string;
    const headerSubtitle = getSectionValue(cmsContent, 'header', 'subtitle', t.subtitle) as string;

    const missionTitle = getSectionValue(cmsContent, 'mission', 'title', t.missionTitle) as string;
    const missionDesc = getSectionValue(cmsContent, 'mission', 'description', t.missionDesc) as string;

    const visionTitle = getSectionValue(cmsContent, 'vision', 'title', t.visionTitle) as string;
    const visionDesc = getSectionValue(cmsContent, 'vision', 'description', t.visionDesc) as string;

    const valuesTitle = getSectionValue(cmsContent, 'values', 'title', t.valuesTitle) as string;
    const valuesItems = getSectionValue(cmsContent, 'values', 'items', defaultValues[language]) as Array<{ title: string; description: string }>;

    return (
        <>
            {/* Page Header */}
            <PageHero title={headerTitle} subtitle={headerSubtitle} crumb={headerTitle} home={language === "EN" ? "Home" : "Ana Sayfa"} />

            {/* Content */}
            <section className="bg-background-light py-16 dark:bg-background-dark sm:py-24">
                <div className="mx-auto max-w-7xl px-4">
                    <div className="grid gap-12 md:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold text-secondary dark:text-white">
                                {missionTitle}
                            </h2>
                            <p className="mt-4 text-lg leading-relaxed text-secondary/80 dark:text-white/70">
                                {missionDesc}
                            </p>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-secondary dark:text-white">
                                {visionTitle}
                            </h2>
                            <p className="mt-4 text-lg leading-relaxed text-secondary/80 dark:text-white/70">
                                {visionDesc}
                            </p>
                        </div>
                    </div>

                    <div className="mt-16">
                        <h2 className="text-3xl font-bold text-secondary dark:text-white">
                            {valuesTitle}
                        </h2>
                        <div className="mt-8 grid gap-8 md:grid-cols-3">
                            {valuesItems.map((value, index) => (
                                <Reveal key={index} delay={index * 100}>
                                    <Tilt className="fg-panel fg-panel-light h-full">
                                        <div className="p-7">
                                            <span className="fg-mono fg-index">{String(index + 1).padStart(2, "0")}</span>
                                            <div className="fg-ico mb-5 size-12"><span className="material-symbols-outlined">{["verified", "handshake", "bolt"][index % 3]}</span></div>
                                            <h3 className="text-xl font-bold text-secondary dark:text-white">{value.title}</h3>
                                            <p className="mt-2 text-secondary/70 dark:text-white/60">{value.description}</p>
                                        </div>
                                    </Tilt>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { useEncryption } from "@/context/EncryptionContext";
import { useRecaptcha } from "@/hooks/useRecaptcha";
import SuccessModal from "@/components/SuccessModal";
import { parseIcon } from "@/utils/iconUtils";

const translations = {
    TR: {
        title: "İletişim",
        subtitle: "Bizimle iletişime geçin, size yardımcı olmaktan mutluluk duyarız.",
        infoTitle: "İletişim Bilgilerimiz",
        addressTitle: "Adres",
        phoneTitle: "Telefon",
        gsmTitle: "GSM",
        emailTitle: "E-posta",
        formTitle: "Mesaj Gönderin",
        formName: "Ad Soyad",
        formNamePlaceholder: "Adınız Soyadınız",
        formEmail: "E-posta",
        formEmailPlaceholder: "ornek@email.com",
        formPhone: "Telefon",
        formPhonePlaceholder: "+90 (5XX) XXX XX XX",
        formMessage: "Mesajınız",
        formMessagePlaceholder: "Mesajınızı buraya yazın...",
        sendBtn: "Gönder",
        sending: "Gönderiliyor...",
        getDirections: "Yol Tarifi Al",
        successTitle: "Mesajınız Gönderildi!",
        successMessage: "Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız."
    },
    EN: {
        title: "Contact",
        subtitle: "Contact us, we will be happy to assist you.",
        infoTitle: "Contact Information",
        addressTitle: "Address",
        phoneTitle: "Phone",
        gsmTitle: "GSM",
        emailTitle: "Email",
        formTitle: "Send Message",
        formName: "Full Name",
        formNamePlaceholder: "Your Full Name",
        formEmail: "Email",
        formEmailPlaceholder: "example@email.com",
        formPhone: "Phone",
        formPhonePlaceholder: "+90 (5XX) XXX XX XX",
        formMessage: "Your Message",
        formMessagePlaceholder: "Write your message here...",
        sendBtn: "Send",
        sending: "Sending...",
        getDirections: "Get Directions",
        successTitle: "Message Sent!",
        successMessage: "Your message has been sent successfully. We will get back to you shortly."
    }
};

export default function IletisimPage() {
    const { language } = useLanguage();
    const { settings } = useSettings();
    const { secureFetch, ensureReady } = useEncryption();
    useEffect(() => { ensureReady(); }, [ensureReady]); // pre-warm so the first submit is instant
    const t = translations[language];
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
    const [customValues, setCustomValues] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const { executeRecaptcha } = useRecaptcha();

    // Helper to format phone for href (remove spaces, parens)
    const formatPhone = (phone: string) => phone.replace(/[^0-9+]/g, '');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // Append custom fields to message
            let finalMessage = formData.message;
            if (Object.keys(customValues).length > 0) {
                finalMessage += "\n\n--- Ek Bilgiler ---\n";
                Object.entries(customValues).forEach(([key, val]) => {
                    finalMessage += `${key}: ${val}\n`;
                });
            }

            // Get reCAPTCHA token
            const recaptchaToken = await executeRecaptcha('contact_form');

            const res = await secureFetch('/api/contact', {
                method: 'POST',
                body: JSON.stringify({ ...formData, message: finalMessage, recaptchaToken })
            });

            if (res.ok) {
                setShowSuccess(true);
                setFormData({ name: '', email: '', phone: '', message: '' });
                setCustomValues({});
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <section className="bg-secondary py-16 text-white">
                <div className="mx-auto max-w-7xl px-4">
                    <h1 className="text-4xl font-black leading-tight tracking-[-0.033em] md:text-5xl">
                        {language === 'EN' ? t.title : (settings.contact_form_title || t.title)}
                    </h1>
                    <p className="mt-4 text-lg text-white/80">
                        {language === 'EN' ? t.subtitle : (settings.contact_form_subtitle || t.subtitle)}
                    </p>
                </div>
            </section>

            <section className="bg-background-light py-16 dark:bg-background-dark sm:py-24">
                <div className="mx-auto max-w-7xl px-4">
                    <div className="grid gap-12 md:grid-cols-2">
                        <div>
                            <h2 className="text-3xl font-bold text-secondary dark:text-white">{t.infoTitle}</h2>
                            <div className="mt-8 space-y-6">
                                {/* Address */}
                                <div className="flex gap-4">
                                    <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                                        {(() => {
                                            const { name, color } = parseIcon(settings.contact_icon_address || 'location_on');
                                            return <span className="material-symbols-outlined text-2xl" style={{ color: color || undefined }}>{name}</span>
                                        })()}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-secondary dark:text-white">{t.addressTitle}</h3>
                                        <p className="mt-1 whitespace-pre-line text-secondary/70 dark:text-white/60">
                                            {settings.contact_address}
                                        </p>
                                    </div>
                                </div>

                                {/* Phone 1 - Merkez */}
                                {settings.contact_phone && (
                                    <div className="flex gap-4">
                                        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                                            {(() => {
                                                const { name, color } = parseIcon(settings.contact_icon_phone || 'phone');
                                                return <span className="material-symbols-outlined text-2xl" style={{ color: color || undefined }}>{name}</span>
                                            })()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-secondary dark:text-white">{t.phoneTitle}</h3>
                                            <p className="mt-1 text-secondary/70 dark:text-white/60">
                                                <a href={`tel:${formatPhone(settings.contact_phone)}`} className="hover:text-primary transition-colors">
                                                    {settings.contact_phone}
                                                </a>
                                                {settings.contact_phone_1_label && (
                                                    <span className="text-xs text-gray-500 ml-2">({settings.contact_phone_1_label})</span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* GSM Numbers */}
                                {(settings.contact_phone_2 || settings.contact_phone_3) && (
                                    <div className="flex gap-4">
                                        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                                            {(() => {
                                                const { name, color } = parseIcon(settings.contact_icon_gsm || 'smartphone');
                                                return <span className="material-symbols-outlined text-2xl" style={{ color: color || undefined }}>{name}</span>
                                            })()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-secondary dark:text-white">{t.gsmTitle}</h3>
                                            <p className="mt-1 text-secondary/70 dark:text-white/60">
                                                {settings.contact_phone_2 && (
                                                    <>
                                                        <a href={`tel:${formatPhone(settings.contact_phone_2)}`} className="hover:text-primary transition-colors">
                                                            {settings.contact_phone_2}
                                                        </a>
                                                        {settings.contact_phone_2_label && (
                                                            <span className="ml-2">- {settings.contact_phone_2_label}</span>
                                                        )}
                                                        <br />
                                                    </>
                                                )}
                                                {settings.contact_phone_3 && (
                                                    <>
                                                        <a href={`tel:${formatPhone(settings.contact_phone_3)}`} className="hover:text-primary transition-colors">
                                                            {settings.contact_phone_3}
                                                        </a>
                                                        {settings.contact_phone_3_label && (
                                                            <span className="ml-2">- {settings.contact_phone_3_label}</span>
                                                        )}
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Email */}
                                {settings.contact_email && (
                                    <div className="flex gap-4">
                                        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                                            {(() => {
                                                const { name, color } = parseIcon(settings.contact_icon_email || 'mail');
                                                return <span className="material-symbols-outlined text-2xl" style={{ color: color || undefined }}>{name}</span>
                                            })()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-secondary dark:text-white">{t.emailTitle}</h3>
                                            <p className="mt-1 text-secondary/70 dark:text-white/60">
                                                <a href={`mailto:${settings.contact_email}`} className="hover:text-primary transition-colors">{settings.contact_email}</a>
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Map and Directions */}
                            <div className="mt-8">
                                <div className="overflow-hidden rounded-xl shadow-md">
                                    <iframe
                                        src={`https://maps.google.com/maps?q=${settings.contact_map_lat || '39.9876'},${settings.contact_map_lng || '32.7543'}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                        width="100%"
                                        height="400"
                                        style={{ border: 0, aspectRatio: '1/1' }}
                                        allowFullScreen
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title="Google Maps"
                                    ></iframe>
                                </div>
                                <a
                                    href={`https://www.google.com/maps?q=${settings.contact_map_lat || '39.9876'},${settings.contact_map_lng || '32.7543'}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-white transition-transform hover:scale-105 hover:bg-primary/90"
                                >
                                    {(() => {
                                        const { name, color } = parseIcon(settings.contact_icon_directions || 'directions');
                                        return <span className="material-symbols-outlined" style={{ color: color || undefined }}>{name}</span>
                                    })()}
                                    <span>{t.getDirections}</span>
                                </a>
                            </div>
                        </div>

                        <div className="flex flex-col rounded-xl bg-white p-8 shadow-md dark:bg-background-dark">
                            <h2 className="text-2xl font-bold text-secondary dark:text-white">{t.formTitle}</h2>
                            <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-4">
                                {/* Standard Fields */}
                                <div>
                                    <label className="text-sm font-medium text-secondary dark:text-white">
                                        {language === 'EN' ? t.formName : (settings.contact_form_name_label || t.formName)}
                                    </label>
                                    <input
                                        type="text"
                                        className="mt-1 w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                        placeholder={language === 'EN' ? t.formNamePlaceholder : (settings.contact_form_name_placeholder || t.formNamePlaceholder)}
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-secondary dark:text-white">
                                        {language === 'EN' ? t.formEmail : (settings.contact_form_email_label || t.formEmail)}
                                    </label>
                                    <input
                                        type="email"
                                        className="mt-1 w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                        placeholder={language === 'EN' ? t.formEmailPlaceholder : (settings.contact_form_email_placeholder || t.formEmailPlaceholder)}
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-secondary dark:text-white">
                                        {language === 'EN' ? t.formPhone : (settings.contact_form_phone_label || t.formPhone)} *
                                    </label>
                                    <input
                                        type="tel"
                                        className="mt-1 w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                        placeholder={language === 'EN' ? t.formPhonePlaceholder : (settings.contact_form_phone_placeholder || t.formPhonePlaceholder)}
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        required
                                    />
                                </div>

                                {/* Dynamic Fields */}
                                {(() => {
                                    try {
                                        const fields: any[] = JSON.parse(settings.contact_form_fields || "[]");
                                        return fields.map((field) => {
                                            if (!field.enabled) return null;
                                            return (
                                                <div key={field.id} className={`${field.width === 'half' ? 'w-full md:w-[48%]' : 'w-full'}`}>
                                                    <label className="text-sm font-medium text-secondary dark:text-white mb-1 block">
                                                        {field.label} {field.required && '*'}
                                                    </label>
                                                    {field.type === 'textarea' ? (
                                                        <textarea
                                                            className="w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                                            placeholder={field.placeholder}
                                                            required={field.required}
                                                            onChange={(e) => setCustomValues(prev => ({ ...prev, [field.label]: e.target.value }))}
                                                        />
                                                    ) : field.type === 'select' ? (
                                                        <select
                                                            className="w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                                            required={field.required}
                                                            onChange={(e) => setCustomValues(prev => ({ ...prev, [field.label]: e.target.value }))}
                                                        >
                                                            <option value="">{language === 'EN' ? 'Select' : 'Seçiniz'}</option>
                                                            {field.options?.map((opt: string, i: number) => (
                                                                <option key={i} value={opt}>{opt}</option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <input
                                                            type={field.type}
                                                            className="w-full rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                                            placeholder={field.placeholder}
                                                            required={field.required}
                                                            onChange={(e) => setCustomValues(prev => ({ ...prev, [field.label]: e.target.value }))}
                                                        />
                                                    )}
                                                </div>
                                            );
                                        });
                                    } catch { return null; }
                                })()}

                                {/* Message Field */}
                                <div className="flex flex-1 flex-col">
                                    <label className="text-sm font-medium text-secondary dark:text-white">
                                        {language === 'EN' ? t.formMessage : (settings.contact_form_message_label || t.formMessage)}
                                    </label>
                                    <textarea
                                        className="mt-1 flex-1 resize-none rounded-lg border border-secondary/20 bg-background-light px-4 py-2 text-secondary dark:bg-background-dark dark:text-white"
                                        style={{ minHeight: '200px' }}
                                        placeholder={language === 'EN' ? t.formMessagePlaceholder : (settings.contact_form_message_placeholder || t.formMessagePlaceholder)}
                                        value={formData.message}
                                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full rounded-lg bg-primary px-6 py-3 font-bold text-white transition-transform hover:scale-105 hover:bg-primary/90 disabled:opacity-70 disabled:hover:scale-100"
                                >
                                    {isLoading
                                        ? (language === 'EN' ? t.sending : (settings.contact_form_submitting || t.sending))
                                        : (language === 'EN' ? t.sendBtn : (settings.contact_form_submit_btn || t.sendBtn))}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title={language === 'EN' ? t.successTitle : (settings.contact_form_success_title || t.successTitle)}
                message={language === 'EN' ? t.successMessage : (settings.contact_form_success_message || t.successMessage)}
            />
        </>
    );
}

import { NextResponse } from 'next/server';
import { getCampaignEmailTemplate } from '@/lib/email';
import { requireRole } from '@/lib/auth';

export async function POST(req: Request) {
    const auth = await requireRole(req);
    if (!auth.ok) return auth.response;

    try {
        const {
            templateSlug,
            headerBgColor,
            headerTextColor,
            headerImage,
            bodyBgColor,
            bodyTextColor,
            buttonColor,
            footerBgColor,
            footerTextColor,
            footerImage,
            logoUrl,
            headerHtml,
            footerHtml,
            headerTitle,
            bodyContent,
            footerContact,
            buttonText,
            templateData
        } = await req.json();

        if (!templateSlug) {
            return NextResponse.json({ error: 'Template slug is required' }, { status: 400 });
        }

        // Generate preview HTML using the template function with sample data
        const html = getCampaignEmailTemplate(templateSlug, {
            subject: headerTitle || 'Örnek E-posta Konusu',
            campaignTitle: headerTitle, // Pass headerTitle as campaignTitle
            content: bodyContent || '', // Pass bodyContent as content
            footerContact: footerContact,
            recipientName: 'Mehmet Yılmaz',
            customLogoUrl: logoUrl,
            headerBgColor,
            headerTextColor,
            headerImage,
            bodyBgColor,
            bodyTextColor,
            buttonColor,
            footerBgColor,
            footerTextColor,
            footerImage,
            headerHtml,
            footerHtml,
            buttonText,
            templateData,
        });

        return NextResponse.json({ html });
    } catch (error) {
        console.error('Template preview error:', error);
        return NextResponse.json({ error: 'Preview generation failed' }, { status: 500 });
    }
}

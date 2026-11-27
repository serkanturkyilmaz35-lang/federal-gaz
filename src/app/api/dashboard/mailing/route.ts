'use server';

import { NextResponse } from 'next/server';
import { MailingCampaign, User, connectToDatabase } from '@/lib/models';
import { requireRole } from '@/lib/auth';

// GET - List all campaigns
export async function GET(request: Request) {
    const auth = await requireRole(request);
    if (!auth.ok) return auth.response;

    try {
        await connectToDatabase();

        const campaigns = await MailingCampaign.findAll({
            order: [['createdAt', 'DESC']],
        });

        // Get subscriber count
        const subscriberCount = await User.count();

        return NextResponse.json({ campaigns, subscriberCount }, { status: 200 });
    } catch (error) {
        console.error('Mailing GET Error:', error);
        return NextResponse.json({ error: 'Failed to fetch campaigns' }, { status: 500 });
    }
}

// POST - Create new campaign
export async function POST(req: Request) {
    const auth = await requireRole(req);
    if (!auth.ok) return auth.response;

    try {
        const body = await req.json();
        const { name, subject, content, templateSlug, recipientType, recipientIds, externalRecipients, customLogoUrl, customProductImageUrl, campaignTitle, campaignHighlight, status, scheduledAt } = body;

        if (!name || !subject || !content) {
            return NextResponse.json({ error: 'Required fields: name, subject, content' }, { status: 400 });
        }

        await connectToDatabase();

        // Handle recipientIds - could be array or JSON string
        let parsedRecipientIds: number[] = [];
        if (recipientIds) {
            if (Array.isArray(recipientIds)) {
                parsedRecipientIds = recipientIds;
            } else if (typeof recipientIds === 'string') {
                try {
                    parsedRecipientIds = JSON.parse(recipientIds);
                } catch {
                    parsedRecipientIds = [];
                }
            }
        }

        // Handle externalRecipients - could be array or JSON string
        let externalRecipientsJson: string | undefined;
        let externalCount = 0;
        if (externalRecipients) {
            if (Array.isArray(externalRecipients)) {
                externalRecipientsJson = JSON.stringify(externalRecipients);
                externalCount = externalRecipients.length;
            } else if (typeof externalRecipients === 'string') {
                externalRecipientsJson = externalRecipients;
                try {
                    externalCount = JSON.parse(externalRecipients).length;
                } catch {
                    externalCount = 0;
                }
            }
        }

        // Calculate recipient count based on type
        let recipientCount = 0;
        if (recipientType === 'mixed') {
            // Combined: custom members + external recipients
            recipientCount = parsedRecipientIds.length + externalCount;
        } else if (recipientType === 'external' && externalCount > 0) {
            recipientCount = externalCount;
        } else if (recipientType === 'custom' && parsedRecipientIds.length > 0) {
            recipientCount = parsedRecipientIds.length;
        } else {
            recipientCount = await User.count();
        }

        const campaign = await MailingCampaign.create({
            name,
            subject,
            content,
            templateSlug: templateSlug || 'modern',
            recipientType: recipientType || 'all',
            recipientIds: parsedRecipientIds.length > 0 ? JSON.stringify(parsedRecipientIds) : undefined,
            externalRecipients: externalRecipientsJson,
            customLogoUrl,
            customProductImageUrl,
            campaignTitle,
            campaignHighlight,
            status: status || 'draft',
            scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
            recipientCount,
        });

        return NextResponse.json({ success: true, campaign }, { status: 201 });
    } catch (error) {
        console.error('Mailing POST Error:', error);
        return NextResponse.json({
            error: error instanceof Error ? error.message : 'Kampanya oluşturulamadı',
            details: error
        }, { status: 500 });
    }
}

// PUT - Update campaign
export async function PUT(req: Request) {
    const auth = await requireRole(req);
    if (!auth.ok) return auth.response;

    try {
        const body = await req.json();
        const { id, name, subject, content, status, scheduledAt, recipientType, recipientIds, externalRecipients, templateSlug, customLogoUrl, customProductImageUrl, campaignTitle, campaignHighlight } = body;

        if (!id) {
            return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
        }

        await connectToDatabase();

        const campaign = await MailingCampaign.findByPk(id);
        if (!campaign) {
            return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
        }

        // Handle recipientIds - could be array or JSON string
        let parsedRecipientIds: number[] = [];
        if (recipientIds) {
            if (Array.isArray(recipientIds)) {
                parsedRecipientIds = recipientIds;
            } else if (typeof recipientIds === 'string') {
                try {
                    parsedRecipientIds = JSON.parse(recipientIds);
                } catch {
                    parsedRecipientIds = [];
                }
            }
        }

        // Handle externalRecipients
        let externalRecipientsJson: string | undefined;
        if (externalRecipients) {
            if (Array.isArray(externalRecipients)) {
                externalRecipientsJson = JSON.stringify(externalRecipients);
            } else if (typeof externalRecipients === 'string') {
                externalRecipientsJson = externalRecipients;
            }
        }

        // Calculate recipient count based on type
        let recipientCount = campaign.recipientCount;
        if (recipientType) {
            if (recipientType === 'external' && externalRecipientsJson) {
                const parsed = JSON.parse(externalRecipientsJson);
                recipientCount = Array.isArray(parsed) ? parsed.length : 0;
            } else if (recipientType === 'custom' && parsedRecipientIds.length > 0) {
                recipientCount = parsedRecipientIds.length;
            } else if (recipientType === 'all') {
                recipientCount = await User.count();
            }
        }

        await campaign.update({
            name: name ?? campaign.name,
            subject: subject ?? campaign.subject,
            content: content ?? campaign.content,
            status: status ?? campaign.status,
            scheduledAt: scheduledAt ? new Date(scheduledAt) : campaign.scheduledAt,
            recipientType: recipientType ?? campaign.recipientType,
            recipientIds: parsedRecipientIds.length > 0 ? JSON.stringify(parsedRecipientIds) : (recipientType === 'custom' ? undefined : campaign.recipientIds),
            externalRecipients: externalRecipientsJson ?? campaign.externalRecipients,
            templateSlug: templateSlug ?? campaign.templateSlug,
            customLogoUrl: customLogoUrl ?? campaign.customLogoUrl,
            customProductImageUrl: customProductImageUrl ?? campaign.customProductImageUrl,
            campaignTitle: campaignTitle ?? campaign.campaignTitle,
            campaignHighlight: campaignHighlight ?? campaign.campaignHighlight,
            recipientCount,
        });

        return NextResponse.json({ success: true, campaign }, { status: 200 });
    } catch (error) {
        console.error('Mailing PUT Error:', error);
        return NextResponse.json({ error: 'Failed to update campaign' }, { status: 500 });
    }
}


// DELETE - Delete campaign
export async function DELETE(req: Request) {
    const auth = await requireRole(req);
    if (!auth.ok) return auth.response;

    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
        }

        await connectToDatabase();

        const campaign = await MailingCampaign.findByPk(id);
        if (!campaign) {
            return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
        }

        await campaign.destroy();

        return NextResponse.json({ success: true, message: 'Campaign deleted' }, { status: 200 });
    } catch (error) {
        console.error('Mailing DELETE Error:', error);
        return NextResponse.json({ error: 'Failed to delete campaign' }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import { syncPublicFiles } from '@/lib/media-sync';
import { requireRole } from '@/lib/auth';

// POST /api/dashboard/media/sync
export async function POST(request: Request) {
    const auth = await requireRole(request);
    if (!auth.ok) return auth.response;

    try {
        const result = await syncPublicFiles();
        return NextResponse.json({ success: true, result });
    } catch (error) {
        console.error('Sync API Error:', error);
        return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
    }
}

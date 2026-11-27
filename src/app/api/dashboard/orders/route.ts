import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

export async function GET(request: Request) {
    const auth = await requireRole(request);
    if (!auth.ok) return auth.response;

    // TODO: Implement with database
    return NextResponse.json({
        orders: [],
        total: 0,
    });
}

export async function POST(request: Request) {
    const auth = await requireRole(request);
    if (!auth.ok) return auth.response;

    try {
        const data = await request.json();
        // TODO: Save to database
        return NextResponse.json({ message: 'Order created', data });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

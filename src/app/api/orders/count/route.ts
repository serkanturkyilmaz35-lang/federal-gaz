import { NextResponse } from "next/server";
import { Order } from "@/lib/models";
import { requireRole } from '@/lib/auth';

export async function GET(request: Request) {
    const auth = await requireRole(request);
    if (!auth.ok) return auth.response;

    try {
        const count = await Order.count();
        return NextResponse.json({ count });
    } catch (error) {
        console.error("Error getting order count:", error);
        return NextResponse.json({ count: 0 });
    }
}

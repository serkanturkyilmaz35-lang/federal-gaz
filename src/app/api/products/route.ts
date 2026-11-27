import { NextResponse } from 'next/server';
import { Product, connectToDatabase } from '@/lib/models';

// GET - Get all active products (public endpoint)
export async function GET() {
    try {
        await connectToDatabase();

        const products = await Product.findAll({
            where: { isActive: true },
            order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        });

        // Cache for 1 minute so dashboard edits show up quickly, revalidate in background
        return NextResponse.json(
            { products },
            {
                headers: {
                    'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300', 'Netlify-Vary': 'query',
                }
            }
        );
    } catch (error) {
        console.error('Products GET Error:', error);
        return NextResponse.json({ products: [] });
    }
}

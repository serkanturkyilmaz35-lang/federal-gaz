import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

// SECURITY: JWT_SECRET must be set in environment variables
// Build-time friendly: Don't throw during module evaluation
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.warn('WARNING: JWT_SECRET environment variable is not set.');
        return 'build-time-placeholder-secret';
    }
    return secret;
};

export const signToken = (payload: object) => {
    const secret = getJwtSecret();
    if (secret === 'build-time-placeholder-secret') {
        throw new Error('CRITICAL: JWT_SECRET environment variable is not set. Cannot sign tokens.');
    }
    return jwt.sign(payload, secret, { expiresIn: '7d' });
};

export const verifyToken = (token: string) => {
    try {
        const secret = getJwtSecret();
        if (secret === 'build-time-placeholder-secret') {
            return null;
        }
        return jwt.verify(token, secret);
    } catch (error) {
        return null;
    }
};

// Helper function to verify authentication from request
export const verifyAuth = async (request: Request): Promise<{ authenticated: boolean; user?: any }> => {
    try {
        const cookieHeader = request.headers.get('cookie');
        if (!cookieHeader) {
            return { authenticated: false };
        }

        const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
            const [key, value] = cookie.trim().split('=');
            acc[key] = value;
            return acc;
        }, {} as Record<string, string>);

        const token = cookies['auth_token'];
        if (!token) {
            return { authenticated: false };
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            return { authenticated: false };
        }

        return { authenticated: true, user: decoded };
    } catch (error) {
        console.error('Auth verification error:', error);
        return { authenticated: false };
    }
};

/**
 * Guard for admin/dashboard API handlers. Call first in every handler:
 *   const auth = await requireRole(request);
 *   if (!auth.ok) return auth.response;
 * 401 when there is no valid session, 403 when the role is not allowed.
 */
export const requireRole = async (request: Request, roles: string[] = ['admin', 'editor']) => {
    const auth = await verifyAuth(request);
    if (!auth.authenticated) {
        return { ok: false as const, response: NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }) };
    }
    const role = (auth.user as { role?: string } | undefined)?.role;
    if (!role || !roles.includes(role)) {
        return { ok: false as const, response: NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 }) };
    }
    return { ok: true as const, user: auth.user };
};

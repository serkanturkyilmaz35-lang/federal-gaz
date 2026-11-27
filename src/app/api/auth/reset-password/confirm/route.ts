import { NextResponse } from 'next/server';
import { User, OTPToken, connectToDatabase } from '@/lib/models';
import bcrypt from 'bcrypt';
import { isLockedOut, recordFailure, clearFailures, normalizeEmail } from '@/lib/otp';

// Use secure token validation logic
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { token, password } = body;
        const email = body.email ? normalizeEmail(String(body.email)) : '';

        if (!token || !password || !email) {
            return NextResponse.json({ error: 'E-posta, kod ve yeni şifre gereklidir. Lütfen yeni bir sıfırlama bağlantısı isteyin.' }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
        }

        await connectToDatabase();

        // 1. The code must belong to THIS email (a bare 6-digit code is not enough), with brute-force lockout
        if (await isLockedOut(email)) {
            return NextResponse.json({ error: 'Çok fazla hatalı deneme. Lütfen 15 dakika sonra tekrar deneyin.' }, { status: 429 });
        }

        const otpRecord = await OTPToken.findOne({
            where: { email, token: String(token), isUsed: false },
            order: [['createdAt', 'DESC']],
        });

        if (!otpRecord) {
            await recordFailure(email);
            return NextResponse.json({ error: 'Geçersiz veya kullanılmış kod.' }, { status: 400 });
        }

        if (new Date() > otpRecord.expiresAt) {
            return NextResponse.json({ error: 'Kodun süresi dolmuş.' }, { status: 400 });
        }

        // 2. Find User by Email (Secure)
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 404 });
        }

        console.log(`Updating password for user: ${email} (via valid token)`);

        // 3. Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Update password raw SQL (to bypass hooks/double hash checks)
        const sequelize = (await import('@/lib/db')).getDb();
        await sequelize.query(
            'UPDATE users SET password_hash = ?, updatedAt = NOW() WHERE id = ?',
            { replacements: [hashedPassword, user.id] }
        );

        // 5. Mark Token as Used
        await Promise.all([otpRecord.update({ isUsed: true }), clearFailures(email)]);

        console.log(`✅ Password updated successfully for ${email}`);

        return NextResponse.json({ message: 'Password updated successfully' }, { status: 200 });

    } catch (error) {
        console.error('Password Confirm Error:', error);
        return NextResponse.json({ error: 'Sunucu hatası oluştu.' }, { status: 500 });
    }
}

// OTP Request Route - Brevo SMTP optimized
import { NextResponse } from 'next/server';
import { connectToDatabase, User, OTPToken } from '@/lib/models';
import { sendEmail } from '@/lib/email';
import { Op } from 'sequelize';
import { generateCode, normalizeEmail, tooManyRequests, invalidateOpenCodes, purgeOldCodes } from '@/lib/otp';

// Minimal OTP email for speed (smaller payload = faster)
const getMinimalOTPHtml = (name: string, otp: string) => `
<div style="font-family:Arial,sans-serif;max-width:400px;margin:0 auto;padding:20px;text-align:center">
<h2 style="color:#8B0000">Federal Gaz</h2>
<p>Merhaba <strong>${name}</strong>,</p>
<p>Doğrulama kodunuz:</p>
<div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#8B0000;background:#f5f5f5;padding:15px;border-radius:8px;margin:20px 0">${otp}</div>
<p style="color:#666;font-size:12px">Bu kod 2 dakika geçerlidir.</p>
</div>`;

export async function POST(request: Request) {
    const t0 = Date.now();

    try {
        let { email } = await request.json();
        if (!email) {
            return NextResponse.json({ error: 'E-posta adresi gereklidir' }, { status: 400 });
        }
        email = normalizeEmail(email);

        // DB connection
        await connectToDatabase();
        console.log(`[OTP] DB Connect: ${Date.now() - t0}ms`);

        // Find user - Use lean query
        const user = await User.findOne({
            where: { email, role: { [Op.in]: ['admin', 'editor'] } },
            attributes: ['id', 'name', 'email'],
            raw: true
        });
        console.log(`[OTP] User Query: ${Date.now() - t0}ms`);

        if (!user) {
            return NextResponse.json({ error: 'Bu e-posta adresi ile kayıtlı yetkili kullanıcı bulunamadı.' }, { status: 404 });
        }

        // Throttle: limits mail spam and the number of guessable codes per email
        if (await tooManyRequests(email)) {
            return NextResponse.json({ error: 'Çok fazla kod istendi. Lütfen birkaç dakika sonra tekrar deneyin.' }, { status: 429 });
        }

        // Generate (crypto-secure) and save OTP; any earlier unused code stops working
        const otp = generateCode();
        await invalidateOpenCodes(email);
        await OTPToken.create({
            email,
            token: otp,
            expiresAt: new Date(Date.now() + 2 * 60 * 1000), // 2 mins
            isUsed: false
        });
        console.log(`[OTP] Token Save: ${Date.now() - t0}ms`);

        // Send email via Brevo - AWAIT for reliability in serverless
        // Backgrounding without await in Cloudflare/Netlify often leads to delays or failures
        // (housekeeping of old rows runs alongside the send, it never blocks the response)
        const [emailResult] = await Promise.all([
            sendEmail({
                to: email,
                subject: 'Doğrulama Kodu - Federal Gaz',
                html: getMinimalOTPHtml(user.name, otp),
            }),
            purgeOldCodes().catch(() => undefined),
        ]);

        if (!emailResult.success) {
            console.error('[OTP] Email delivery failed:', emailResult.error);
            // Do not claim success: the user would wait for a mail that never comes.
            return NextResponse.json({ error: 'Doğrulama kodu e-posta ile gönderilemedi. Lütfen tekrar deneyin.' }, { status: 502 });
        }

        console.log(`[OTP] Total API Time: ${Date.now() - t0}ms`);
        return NextResponse.json({ message: 'Doğrulama kodu e-posta adresinize gönderildi.' });

    } catch (error) {
        console.error('[OTP] Error:', error);
        return NextResponse.json({ error: 'Sunucu hatası oluştu, lütfen tekrar deneyin.' }, { status: 500 });
    }
}




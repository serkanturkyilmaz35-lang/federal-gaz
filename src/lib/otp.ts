import crypto from 'crypto';
import { Op } from 'sequelize';
import { OTPToken } from '@/lib/models';

/**
 * Helpers for the 6-digit OTP / password-reset codes stored in `otp_tokens`.
 * Works with the existing columns only (no schema change): a failed guess is recorded as a
 * used row whose token is the marker 'FAIL', so lockout state is shared by every serverless instance.
 */
const FAIL = 'FAIL';
const MAX_FAILS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const REQUEST_WINDOW_MS = 10 * 60 * 1000;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Cryptographically secure 6-digit code (Math.random is predictable). */
export const generateCode = () => crypto.randomInt(100000, 1000000).toString();

/** Too many wrong guesses for this email recently? */
export async function isLockedOut(email: string): Promise<boolean> {
    const fails = await OTPToken.count({
        where: { email, token: FAIL, createdAt: { [Op.gt]: new Date(Date.now() - LOCKOUT_MS) } },
    });
    return fails >= MAX_FAILS;
}

export const recordFailure = (email: string) =>
    OTPToken.create({ email, token: FAIL, expiresAt: new Date(Date.now() + LOCKOUT_MS), isUsed: true });

export const clearFailures = (email: string) =>
    OTPToken.destroy({ where: { email, token: FAIL } });

/** Too many codes requested for this email recently (mail spam / guess-surface growth)? */
export async function tooManyRequests(email: string): Promise<boolean> {
    const n = await OTPToken.count({
        where: { email, token: { [Op.ne]: FAIL }, createdAt: { [Op.gt]: new Date(Date.now() - REQUEST_WINDOW_MS) } },
    });
    return n >= MAX_REQUESTS;
}

/** A new code replaces all earlier unused ones, so only one code per email is ever guessable. */
export const invalidateOpenCodes = (email: string) =>
    OTPToken.update({ isUsed: true }, { where: { email, isUsed: false, token: { [Op.ne]: FAIL } } });

/** Best-effort housekeeping: drop rows older than a day (the table only grows otherwise). */
export const purgeOldCodes = () =>
    OTPToken.destroy({ where: { createdAt: { [Op.lt]: new Date(Date.now() - 24 * 60 * 60 * 1000) } }, limit: 200 });

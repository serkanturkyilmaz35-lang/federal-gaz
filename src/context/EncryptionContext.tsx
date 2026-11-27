"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";

// node-forge is ~280 KB: load it only when a page really needs encryption (login, register,
// contact, profile) instead of shipping it to every visitor on every page.
type Forge = typeof import("node-forge");
let forgePromise: Promise<Forge> | null = null;
const loadForge = (): Promise<Forge> => (forgePromise ??= import("node-forge").then((m) => (m as unknown as { default: Forge }).default ?? (m as unknown as Forge)));

interface EncryptionContextType {
    isReady: boolean;
    /** Starts the handshake if it has not started yet (idempotent). Call it from pages that submit encrypted data. */
    ensureReady: () => Promise<void>;
    encrypt: (data: any) => Promise<string | null>;
    decrypt: (encrypted: string) => Promise<any | null>;
    secureFetch: (url: string, options?: RequestInit) => Promise<Response>;
    refreshSession: () => Promise<void>;
}

const EncryptionContext = createContext<EncryptionContextType>({
    isReady: false,
    ensureReady: async () => { },
    encrypt: async () => null,
    decrypt: async () => null,
    secureFetch: async () => new Response(),
    refreshSession: async () => { },
});

export const useEncryption = () => useContext(EncryptionContext);

async function encryptAES(data: string, keyHex: string): Promise<string> {
    const forge = await loadForge();
    const key = forge.util.hexToBytes(keyHex);
    const iv = forge.random.getBytesSync(12);
    const cipher = forge.cipher.createCipher('AES-GCM', key);
    cipher.start({ iv: iv });
    cipher.update(forge.util.createBuffer(data, 'utf8'));
    cipher.finish();
    const encrypted = cipher.output.getBytes();
    const tag = cipher.mode.tag.getBytes();
    return forge.util.encode64(iv + tag + encrypted);
}

async function decryptAES(encryptedBase64: string, keyHex: string): Promise<string | null> {
    try {
        const forge = await loadForge();
        const decoded = forge.util.decode64(encryptedBase64);
        const iv = decoded.slice(0, 12);
        const tag = decoded.slice(12, 28);
        const encrypted = decoded.slice(28);
        const key = forge.util.hexToBytes(keyHex);

        const decipher = forge.cipher.createDecipher('AES-GCM', key);
        decipher.start({ iv: iv, tag: forge.util.createBuffer(tag) });
        decipher.update(forge.util.createBuffer(encrypted));
        const pass = decipher.finish();

        if (pass) {
            return decipher.output.toString();
        }
        return null;
    } catch (e) {
        console.error("AES Decryption Error", e);
        return null;
    }
}

export const EncryptionProvider = ({ children }: { children: React.ReactNode }) => {
    const [isReady, setIsReady] = useState(false);
    // The key lives in a ref so secureFetch always sees the latest value, even when it is
    // called right after the handshake finished (before React re-rendered).
    const aesKeyRef = useRef<string | null>(null);
    const handshakeRef = useRef<Promise<void> | null>(null);

    const performHandshake = useCallback(async (retryCount = 0): Promise<void> => {
        const maxRetries = 3;

        try {
            const forge = await loadForge();

            // 1. Generate AES Key (32 bytes = 256 bit)
            const keyBytes = forge.random.getBytesSync(32);
            const keyHex = forge.util.bytesToHex(keyBytes);

            // 2. Fetch Server Public Key with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

            const keyRes = await fetch('/api/auth/keys', { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!keyRes.ok) {
                console.warn("Failed to get public key, proceeding without E2EE");
                setIsReady(true);
                return;
            }
            const { publicKey } = await keyRes.json();

            // 3. Encrypt AES Key with RSA Public Key
            const rsaPublicKey = forge.pki.publicKeyFromPem(publicKey);
            const encryptedKey = rsaPublicKey.encrypt(keyHex, 'RSA-OAEP', {
                md: forge.md.sha256.create(),
                mgf1: {
                    md: forge.md.sha1.create()
                }
            });
            const encryptedKeyBase64 = forge.util.encode64(encryptedKey);

            // 4. Send to Server
            const shakeRes = await fetch('/api/auth/handshake', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ encryptedSessionKey: encryptedKeyBase64 })
            });

            if (!shakeRes.ok) {
                // Retry with fresh key fetch if handshake fails
                if (retryCount < maxRetries) {
                    console.warn(`Handshake failed, retrying (${retryCount + 1}/${maxRetries})...`);
                    await new Promise(resolve => setTimeout(resolve, 500));
                    return performHandshake(retryCount + 1);
                }
                console.warn("Handshake failed after retries, proceeding without E2EE");
                setIsReady(true);
                return;
            }

            aesKeyRef.current = keyHex;
            setIsReady(true);
        } catch (error) {
            console.error("E2EE Handshake Error:", error);
            // Still set isReady to true to allow form submission (graceful degradation)
            setIsReady(true);
        }
    }, []);

    const ensureReady = useCallback(() => {
        if (!handshakeRef.current) handshakeRef.current = performHandshake();
        return handshakeRef.current;
    }, [performHandshake]);

    const refreshSession = useCallback(() => {
        handshakeRef.current = performHandshake();
        return handshakeRef.current;
    }, [performHandshake]);

    const encrypt = async (data: any): Promise<string | null> => {
        await ensureReady();
        if (!aesKeyRef.current) return null;
        return encryptAES(JSON.stringify(data), aesKeyRef.current);
    };

    const decrypt = async (encrypted: string): Promise<any | null> => {
        await ensureReady();
        if (!aesKeyRef.current) return null;
        const json = await decryptAES(encrypted, aesKeyRef.current);
        if (json) {
            try {
                return JSON.parse(json);
            } catch (e) {
                console.error("JSON Parse Error after decryption", e);
                return null;
            }
        }
        return null;
    };

    const secureFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
        // Wait for the handshake (starts it if this is the first encrypted call on the page)
        await ensureReady();
        const aesKey = aesKeyRef.current;

        if (!aesKey) {
            // E2EE not available, use regular fetch (graceful degradation)
            console.warn("E2EE not available, using unencrypted fetch");
            return fetch(url, options);
        }

        let body = options.body;
        // Encrypt body if it exists and is not GET/HEAD
        if (body && typeof body === 'string' && options.method && !['GET', 'HEAD'].includes(options.method)) {
            const encryptedBody = await encryptAES(body, aesKey);
            body = JSON.stringify({ encryptedData: encryptedBody });
        }

        const headers = new Headers(options.headers);
        headers.set('Content-Type', 'application/json');

        const newOptions = { ...options, body, headers };

        const res = await fetch(url, newOptions);

        // Check if response is encrypted
        const clone = res.clone();
        try {
            const data = await clone.json();
            if (data.encryptedData) {
                const decryptedJson = await decryptAES(data.encryptedData, aesKey);
                if (decryptedJson) {
                    // Create a new Response with decrypted body
                    return new Response(decryptedJson, {
                        status: res.status,
                        statusText: res.statusText,
                        headers: res.headers
                    });
                }
            }
        } catch (e) {
            // Not JSON or Not Encrypted, return original response
        }

        return res;
    };

    return (
        <EncryptionContext.Provider value={{ isReady, ensureReady, encrypt, decrypt, secureFetch, refreshSession }}>
            {children}
        </EncryptionContext.Provider>
    );
};

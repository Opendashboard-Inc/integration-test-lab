import type {IntegrationParams, OAuth2Auth} from '@opendashboard-inc/integration-core';
import crypto from "crypto";


const ENCRYPTION_KEY = crypto
    .createHash('sha256')
    .update(process.env.OAUTH2_STATE_SECRET || 'opendashboard-dev-secret')
    .digest(); // 32 bytes

const IV_LENGTH = 16; // AES block size

function encrypt(text: string): string {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf-8'), cipher.final()]);
    return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

function decrypt(encrypted: string): string {
    const [ivHex, encryptedHex] = encrypted.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const encryptedText = Buffer.from(encryptedHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    return decrypted.toString('utf-8');
}

function sign(data: string): string {
    return crypto.createHmac('sha256', ENCRYPTION_KEY).update(data).digest('hex');
}


export interface OAuth2StatePayload {
    connectionName: string;
    connectionId?: string;
    clientId?: string;
    clientSecret?: string;
    integrationParams: IntegrationParams,
    metadata?: Record<string, any>;
}

export function encodeState(payload: OAuth2StatePayload): string {
    const stateData = {...payload};
    if (stateData.clientSecret) {
        stateData.clientSecret = encrypt(stateData.clientSecret);
    }

    const base64 = Buffer.from(JSON.stringify(stateData)).toString('base64url');
    const sig = sign(base64);
    return `${base64}.${sig}`;
}

export function decodeState(state: string): OAuth2StatePayload {
    const [base64, sig] = state.split('.');
    if (!base64 || !sig) throw new Error('Invalid OAuth2 state format');

    const expectedSig = sign(base64);
    if (sig !== expectedSig) throw new Error('OAuth2 state signature mismatch');

    const json = Buffer.from(base64, 'base64url').toString('utf-8');
    const parsed: OAuth2StatePayload = JSON.parse(json);

    if (parsed.clientSecret) {
        parsed.clientSecret = decrypt(parsed.clientSecret);
    }

    return parsed;
}


export interface OAuth2Credentials {
    clientId: string;
    clientSecret: string;
}

export interface OAuth2Configs {
    credentials: OAuth2Credentials;
    redirectUri: string;
}

export interface OAuth2AuthInfo {
    clientId?: string;
    clientSecret?: string;
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
    scope?: string;
    obtained_at?: number; // timestamp for tracking expiry
}

export function createOAuth2Helper(params: {
    auth: OAuth2Auth;
    credentials: OAuth2Credentials;
    redirectUri: string;
}) {
    const { auth, credentials, redirectUri } = params;

    const getRedirectURL = (state: string): string => {
        const searchParams = new URLSearchParams({
            response_type: 'code',
            client_id: credentials.clientId,
            redirect_uri: redirectUri,
            scope: (auth.scopes || []).join(' '),
            state,
            ...auth.extraAuthParams,
        });

        return `${auth.authUrl}?${searchParams.toString()}`;
    };

    const exchangeCode = async (code: string): Promise<OAuth2AuthInfo> => {
        const res = await fetch(auth.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                grant_type: 'authorization_code',
                client_id: credentials.clientId,
                client_secret: credentials.clientSecret,
                redirect_uri: redirectUri,
            }).toString(),
        });

        if (!res.ok) {
            throw new Error(`[OAuth2] Token exchange failed: ${await res.text()}`);
        }

        const data: any = await res.json();
        return {
            ...data,
            obtained_at: Date.now(),
        };
    };

    const shouldRefresh = (tokens: OAuth2AuthInfo): boolean => {
        if (!tokens.expires_in || !tokens.obtained_at || !tokens.refresh_token) return false;
        const now = Date.now();
        const expiresAt = tokens.obtained_at + tokens.expires_in * 1000;
        return now >= expiresAt - 600000; // Refresh 10 minutes before expiry
    };

    const refreshAccessToken = async (tokens: OAuth2AuthInfo): Promise<OAuth2AuthInfo> => {
        if (!tokens.refresh_token) throw new Error('Missing refresh token');

        const res = await fetch(auth.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: tokens.refresh_token,
                client_id: credentials.clientId,
                client_secret: credentials.clientSecret,
            }).toString(),
        });

        if (!res.ok) {
            throw new Error(`[OAuth2] Refresh token failed: ${await res.text()}`);
        }

        const data: any = await res.json();
        return {
            ...tokens,
            ...data,
            obtained_at: Date.now(),
        };
    };

    return {
        getRedirectURL,
        exchangeCode,
        shouldRefresh,
        refreshAccessToken,
    };
}


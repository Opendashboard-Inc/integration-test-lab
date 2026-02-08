export type AuthType = 'apiKey' | 'oauth2' | 'custom';

export type AuthFieldType = 'string' | 'password';

export interface AuthField {
    label: string;
    type: AuthFieldType;
    description?: string;
}

export type AuthFieldMap = Record<string, AuthField>;

export interface BaseAuth {
    type: AuthType;
    fields?: AuthFieldMap;
    identity?: (credentials: Record<string, string>) => Promise<string>;
    verify: (credentials: Record<string, string>) => Promise<boolean | string>;
}

export interface ApiKeyAuth extends BaseAuth {
    type: 'apiKey';
}

export interface CustomAuth extends BaseAuth {
    type: 'custom';
}

export interface OAuth2Auth extends Omit<BaseAuth, 'verify'> {
    type: 'oauth2';
    authUrl: string;
    tokenUrl: string;
    scopes?: string[];
    extraAuthParams?: Record<string, string>;
}

export interface OAuth2AuthProps {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
}

export type ServiceAuth =
    | ApiKeyAuth
    | CustomAuth
    | OAuth2Auth;

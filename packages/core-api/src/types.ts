import {DropdownOption, IntegrationDefinition, IntegrationFilesAPI, IntegrationParams, IntegrationStoreAPI, WebhookTriggerPayload} from '@opendashboard-inc/integration-core';
import {OAuth2Configs, OAuth2Credentials, OAuth2StatePayload} from "./oauth2";

export type GetIntegrationEntryPath = (params: IntegrationParams) => Promise<string>;
export type VerifyAuth = (params: VerifyAuthParams) => Promise<boolean>;

export interface IntegrationCredentials {
    id?: string;
    name: string
    integration: string;
    identity?: string; // eg email, name etc.
    credentials: Record<string, string>;
}


export interface VerifyAuthParams {
    connectionId?: string;
    name?: string;
    integration: IntegrationParams;
    credentials: Record<string, string>;
    saveConnection: (data: {
        id?: string;
        name?: string;
        identity?: string;
        integration: IntegrationParams;
        credentials: Record<string, string>;
    }) => Promise<void>;
}

export interface ConnectionAPI {
    save: (data: IntegrationCredentials) => Promise<void>;
    get: (integration: string, id: string) => Promise<IntegrationCredentials | null>;
    delete: (integration: string, id: string) => Promise<void>;
    OAuth2Configs?: (integration: string) => Promise<OAuth2Configs>
}

export interface RunStepParams<TOutput> {
    integration: IntegrationParams;
    type: 'action' | 'trigger';
    name: string;
    mode?: 'run' | 'test';
    connectionId?: string;
    log: (...args: any[]) => void;
    store: IntegrationStoreAPI
    files: IntegrationFilesAPI
    propsValue: any;
    payload?: WebhookTriggerPayload;
    webhookUrl: string;
    connection: ConnectionAPI
}

export interface HandleOAuth2CallbackParams {
    integration: IntegrationDefinition;
    queryParams: Record<string, string>;
    state: OAuth2StatePayload;
    credentials: OAuth2Credentials;
    redirectUri: string;
    connection: ConnectionAPI
}

interface RefreshOAuth2IfNeededParams {
    integration: IntegrationDefinition;
    connection: IntegrationCredentials;
    connectionAPI: ConnectionAPI;
}

export interface ResolveDropdownParams extends RunStepParams<any> {
    key: string;
}

export type ResolveDropdownResponse = Array<DropdownOption>

export interface CoreApi {
    getIntegration: (params: IntegrationParams) => Promise<IntegrationDefinition>;
    runStep: <TOutput>(params: RunStepParams<TOutput>) => Promise<TOutput | TOutput[]>;
    // resolveDropdownOptions: typeof resolveDropdownOptions;
    resolveDropdownOptions: (params: ResolveDropdownParams) => Promise<ResolveDropdownResponse>;
    verifyAuth: (params: VerifyAuthParams) => Promise<boolean | string>;
    getIdentity: (params: VerifyAuthParams) => Promise<string | null | undefined | void>;
    getOAuth2RedirectURL: (params: { integration: IntegrationDefinition; state: string, credentials: OAuth2Credentials, redirectUri: string }) => string;
    handleOAuth2Callback: (params: HandleOAuth2CallbackParams) => Promise<void>;
    onTriggerEnabled: (params: RunStepParams<void>) => Promise<void>,
    onTriggerDisabled: (params: RunStepParams<void>) => Promise<void>;
    refreshOAuth2IfNeeded: (params: RefreshOAuth2IfNeededParams) => Promise<void>;
}

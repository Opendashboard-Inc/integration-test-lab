import {AnyProperty} from "../properties";

export interface IntegrationStep<TInput, TOutput> {
    identifier: string;
    displayName: string;
    description?: string;
    props?: Record<string, AnyProperty>;
    requireAuth?: boolean;
    sampleData?: TOutput;

    run: (context: IntegrationContext<TInput>) => Promise<TOutput | TOutput[]>;
    test?: (context: IntegrationContext<TInput>) => Promise<TOutput | TOutput[]>;
}

export type IntegrationStoreScope = 'global' | 'workspace' | 'workflow';

export interface IntegrationStoreAPI {
    get: <T>(scope: IntegrationStoreScope, key: string) => Promise<T | null>;
    set: <T>(scope: IntegrationStoreScope, key: string, value: T) => Promise<void>;
    delete: (scope: IntegrationStoreScope, key?: string) => Promise<void>;
}

export interface IntegrationFile {
    name: string;
    url: string;
}

export interface IntegrationFilesAPI {
    write: (params: { fileName: string; data: Buffer }) => Promise<IntegrationFile>;
}

export interface WebhookTriggerPayload {
    headers: Record<string, string>;
    body: any;
    query: Record<string, string>;
    method: string;
}

export interface IntegrationContext<TProps = any, TAuth = any> {
    propsValue: TProps;
    auth?: TAuth;
    payload?: WebhookTriggerPayload; // for webhook triggers
    webhookUrl?: string; // for webhook triggers
    log: (...args: any[]) => void;
    store: IntegrationStoreAPI
    files: IntegrationFilesAPI
}




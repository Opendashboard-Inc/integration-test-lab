import { Trigger, Property, WebhookTriggerPayload } from '@opendashboard-inc/integration-core';

export const webhookReceived: Trigger<{
    authType: 'none' | 'basic_token' | 'basic_credentials' | 'bearer' | 'custom';
    basicRawToken?: string;
    basicUsername?: string;
    basicPassword?: string;
    bearerToken?: string;
    customHeaders?: { key: string; value: string }[];
    allowedMethod: 'get' | 'post' | 'put' | 'patch' | 'delete';
}, WebhookTriggerPayload> = {
    identifier: 'webhookReceived',
    displayName: 'Webhook Received',
    description: 'Triggered when data is posted to a webhook endpoint.',
    type: 'WEBHOOK',

    props: {
        authType: Property.StaticDropdown({
            displayName: 'Authentication Type',
            required: true,
            defaultValue: 'none',
            options: [
                { label: 'None', value: 'none' },
                { label: 'Basic (Token)', value: 'basic_token' },
                { label: 'Basic (Username + Password)', value: 'basic_credentials' },
                { label: 'Bearer Token', value: 'bearer' },
                { label: 'Custom Header(s)', value: 'custom' },
            ],
        }),
        basicRawToken: Property.ShortText({
            displayName: 'Expected Basic Token',
            description: 'Provide the full token string (e.g., Basic abc==)',
            required: true,
            visibleIf: { key: 'authType', equals: 'basic_token' },
        }),
        basicUsername: Property.ShortText({
            displayName: 'Username',
            required: true,
            visibleIf: { key: 'authType', equals: 'basic_credentials' },
        }),
        basicPassword: Property.ShortText({
            displayName: 'Password',
            required: true,
            visibleIf: { key: 'authType', equals: 'basic_credentials' },
        }),
        bearerToken: Property.ShortText({
            displayName: 'Expected Bearer Token',
            required: true,
            visibleIf: { key: 'authType', equals: 'bearer' },
        }),
        customHeaders: Property.KeyValueArray({
            displayName: 'Required Custom Headers',
            required: true,
            visibleIf: { key: 'authType', equals: 'custom' },
        }),
        allowedMethod: Property.StaticDropdown({
            displayName: 'Allowed HTTP Method',
            required: true,
            defaultValue: 'post',
            options: [
                { label: 'GET', value: 'get' },
                { label: 'POST', value: 'post' },
                { label: 'PUT', value: 'put' },
                { label: 'PATCH', value: 'patch' },
                { label: 'DELETE', value: 'delete' },
            ],
        }),
    },

    async run({ propsValue, payload }) {
        const method = (payload?.method || 'get').toLowerCase();
        const headers = Object.fromEntries(
            Object.entries(payload?.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
        );

        // ✅ Method check
        if (method !== propsValue.allowedMethod.toLowerCase()) {
            throw new Error(
                `Invalid method: expected ${propsValue.allowedMethod.toUpperCase()}, received ${method.toUpperCase()}`
            );
        }

        // ✅ Auth check
        switch (propsValue.authType) {
            case 'basic_token': {
                const actual = headers['authorization'] || '';
                const expected = propsValue.basicRawToken?.startsWith('Basic ')
                                 ? propsValue.basicRawToken
                                 : `Basic ${propsValue.basicRawToken}`;
                if (actual !== expected) {
                    throw new Error(`Invalid Basic Auth token.`);
                }
                break;
            }

            case 'basic_credentials': {
                const encoded = Buffer.from(
                    `${propsValue.basicUsername}:${propsValue.basicPassword}`
                ).toString('base64');
                const actual = headers['authorization'] || '';
                if (actual !== `Basic ${encoded}`) {
                    throw new Error(`Invalid Basic Auth credentials.`);
                }
                break;
            }

            case 'bearer': {
                const actual = headers['authorization'] || '';
                const expected = `Bearer ${propsValue.bearerToken}`;
                if (actual !== expected) {
                    throw new Error(`Invalid Bearer token.`);
                }
                break;
            }

            case 'custom': {
                for (const { key, value } of propsValue.customHeaders || []) {
                    const actual = headers[key.toLowerCase()];
                    if (actual !== value) {
                        throw new Error(`Missing or incorrect header: ${key}`);
                    }
                }
                break;
            }

            case 'none':
            default:
                // no validation
                break;
        }

        const data: WebhookTriggerPayload = {
            headers: payload?.headers || {},
            body: payload?.body || '{}',
            query: payload?.query || {},
            method: payload?.method || 'get',
        };

        return [data];
    },

    async onEnabled({ store, webhookUrl }) {
        await store.set('workflow', 'webhookUrl', webhookUrl);
    },

    async onDisabled({ store }) {
        await store.delete('workflow', 'webhookUrl');
    },

    sampleData: {
        headers: {
            Authorization: 'Bearer sample-token',
        },
        body: { message: 'Test payload' },
        query: { key: 'value' },
        method: 'post',
    },
};

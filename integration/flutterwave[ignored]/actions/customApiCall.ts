import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;
    headers?: { key: string; value: string }[];
    body?: string;
}

interface Output {
    status: number;
    response: any;
}

export const customApiCall: Action<Input, Output> = {
    identifier: 'customApiCall',
    displayName: 'Custom API Call',
    description: 'Make an arbitrary request to any Flutterwave API endpoint',
    intent: 'read',

    props: {
        method: Property.StaticDropdown({
            displayName: 'HTTP Method',
            defaultValue: 'GET',
            options: [
                { label: 'GET', value: 'GET' },
                { label: 'POST', value: 'POST' },
                { label: 'PUT', value: 'PUT' },
                { label: 'DELETE', value: 'DELETE' },
            ],
        }),
        path: Property.ShortText({
            displayName: 'API Path (e.g. /transactions)',
            required: true,
        }),
        headers: Property.KeyValueArray({
            displayName: 'Custom Headers (optional)',
            required: false,
        }),
        body: Property.LongText({
            displayName: 'Request Body (JSON)',
            required: false,
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>) => {
        const { method, path, headers, body } = propsValue;

        const extraHeaders = headers
            ? Object.fromEntries(headers.map(({ key, value }) => [key, value]))
            : {};

        const fullHeaders = {
            Authorization: `Bearer ${auth.secretKey}`,
            'Content-Type': 'application/json',
            ...extraHeaders,
        };

        const res = await fetch(`https://api.flutterwave.com${path}`, {
            method,
            headers: fullHeaders,
            body: ['POST', 'PUT'].includes(method) ? body || '{}' : undefined,
        });

        const json = await res.json();
        return {
            status: res.status,
            response: json,
        };
    },
};
import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;
    body?: string;
}

interface Output {
    status: number;
    data: any;
}

export const customApiCall: Action<Input, Output> = {
    identifier: 'customApiCall',
    displayName: 'Custom API Call',
    description: 'Send a raw request to the Google Sheets API proxy endpoint.',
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
        path: Property.ShortText({ displayName: 'API Path', required: true }),
        body: Property.LongText({
            displayName: 'Body (JSON)',
            description: 'Used with POST/PUT only.',
            required: false,
        }),
    },

    run: async ({ propsValue, auth }) => {
        const res = await fetch(`https://sheet-api.odashboard.com${propsValue.path}`, {
            method: propsValue.method,
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: ['POST', 'PUT'].includes(propsValue.method) ? propsValue.body || '{}' : undefined,
        });

        const json = await res.json();
        return { status: res.status, data: json };
    },
};

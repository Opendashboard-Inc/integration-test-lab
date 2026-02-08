import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    endpoint: string;
    method: 'GET' | 'POST';
    body?: string;
}

interface Output {
    response: any;
}

export const customApiCall: Action<Input, Output> = {
    identifier: 'customApiCall',
    displayName: 'Custom API Call',
    description: 'Make a custom request to the Apollo API',
    intent: 'read',

    props: {
        endpoint: Property.ShortText({
            displayName: 'Endpoint (e.g., /v1/people/search)',
            required: true,
        }),
        method: Property.StaticDropdown({
            displayName: 'Method',
            required: true,
            options: [
                { label: 'GET', value: 'GET' },
                { label: 'POST', value: 'POST' },
            ],
        }),
        body: Property.LongText({
            displayName: 'Body (JSON)',
            required: false,
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>): Promise<Output> => {
        const res = await fetch(`https://api.apollo.io${propsValue.endpoint}`, {
            method: propsValue.method,
            headers: {
                'X-Api-Key': auth.apiKey,
                'Content-Type': 'application/json',
            },
            body: propsValue.method === 'POST' ? propsValue.body : undefined,
        });

        const json = await res.json();

        if (!res.ok) {
            throw new Error(JSON.stringify(json));
        }

        return { response: json };
    },
};

import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    email: string;
    domain: string;
}

interface Output {
    status: string;
    people: any[];
}

export const searchPeople: Action<Input, Output> = {
    identifier: 'searchPeople',
    displayName: 'Search People',
    description: 'Use the Apollo People Search endpoint to find people using email and domain.',
    intent: 'read',

    props: {
        email: Property.ShortText({
            displayName: 'Email',
            required: true,
        }),
        domain: Property.ShortText({
            displayName: 'Domain',
            required: true,
        }),
    },

    run: async (context: IntegrationContext<Input>): Promise<Output> => {
        const { auth, propsValue } = context;

        const res = await fetch('https://api.apollo.io/v1/people/search', {
            method: 'POST',
            headers: {
                'X-Api-Key': auth.apiKey, // ✅ FIXED header
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: propsValue.email,
                domain: propsValue.domain,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data?.error || 'Failed to search people');
        }

        return {
            status: data.status,
            people: data.people,
        };
    },
};

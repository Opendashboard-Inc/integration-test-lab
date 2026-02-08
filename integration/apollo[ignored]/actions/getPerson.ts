import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

type Inputs = {
    personId: string;
};

type Auth = {
    apiKey: string;
};

export const getPerson: Action<Inputs, Auth> = {
    identifier: 'getPerson',
    displayName: 'Get Person',
    description: 'Retrieve detailed information about a person by ID.',
    intent: 'read',
    props: {
        personId: Property.ShortText({
            displayName: 'Person ID',
            required: true,
        }),
    },
    run: async ({ auth, propsValue }) => {
        const res = await integrationFetch(`https://api.apollo.io/v1/people/${propsValue.personId}`, {
            headers: {
                'Cache-Control': 'no-cache',
                'Content-Type': 'application/json',
                'X-Api-Key': auth.apiKey,
            },
        });

        return await res.json();
    },
};

import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

type Inputs = {
    first_name: string;
    last_name: string;
    email: string;
};

type Auth = {
    apiKey: string;
};

export const createContact: Action<Inputs, Auth> = {
    identifier: 'createContact',
    displayName: 'Create Contact',
    description: 'Create a new contact in Apollo.io',
    intent: 'create',
    props: {
        first_name: Property.ShortText({
            displayName: 'First Name',
            required: true,
        }),
        last_name: Property.ShortText({
            displayName: 'Last Name',
            required: true,
        }),
        email: Property.ShortText({
            displayName: 'Email',
            required: true,
        }),
    },
    run: async ({ auth, propsValue }) => {
        const res = await integrationFetch('https://api.apollo.io/v1/contacts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': auth.apiKey,
            },
            body: JSON.stringify({
                contact: {
                    first_name: propsValue.first_name,
                    last_name: propsValue.last_name,
                    email: propsValue.email,
                },
            }),
        });

        return await res.json();
    },
};

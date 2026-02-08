import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    email: string;
}

interface Output {
    person: any;
}

export const peopleEnrichment: Action<Input, Output> = {
    identifier: 'peopleEnrichment',
    displayName: 'People Enrichment',
    description: 'Enrich a person using their email address',
    intent: 'read',

    props: {
        email: Property.ShortText({
            displayName: 'Email',
            required: true,
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>): Promise<Output> => {
        const res = await fetch('https://api.apollo.io/v1/people/match', {
            method: 'POST',
            headers: {
                'X-Api-Key': auth.apiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: propsValue.email }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(JSON.stringify(data));
        }

        return { person: data.person };
    },
};

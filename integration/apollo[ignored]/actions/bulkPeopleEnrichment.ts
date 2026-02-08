import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    emails: string[]; // max 10
}

interface Output {
    people: any[];
}

export const bulkPeopleEnrichment: Action<Input, Output> = {
    identifier: 'bulkPeopleEnrichment',
    displayName: 'Bulk People Enrichment',
    description: 'Enrich up to 10 people using email addresses',
    intent: 'read',

    props: {
        emails: Property.Array({
            displayName: 'Emails (Max 10)',
            required: true,
            itemsType: 'SHORT_TEXT',
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>): Promise<Output> => {
        const res = await fetch('https://api.apollo.io/v1/people/bulk_match', {
            method: 'POST',
            headers: {
                'X-Api-Key': auth.apiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ emails: propsValue.emails }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(JSON.stringify(data));
        }

        return { people: data.people };
    },
};

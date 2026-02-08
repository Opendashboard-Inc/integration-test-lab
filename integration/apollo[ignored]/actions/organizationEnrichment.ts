import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    domain: string;
}

interface Output {
    organization: any;
}

export const organizationEnrichment: Action<Input, Output> = {
    identifier: 'organizationEnrichment',
    displayName: 'Organization Enrichment',
    description: 'Enrich a company using its domain',
    intent: 'read',

    props: {
        domain: Property.ShortText({
            displayName: 'Company Domain',
            required: true,
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>): Promise<Output> => {
        const res = await fetch('https://api.apollo.io/v1/organizations/enrich', {
            method: 'POST',
            headers: {
                'X-Api-Key': auth.apiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ domain: propsValue.domain }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(JSON.stringify(data));
        }

        return { organization: data.organization };
    },
};

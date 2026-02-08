import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    domains: string[];
}

interface Output {
    organizations: any[];
}

export const bulkOrganizationEnrichment: Action<Input, Output> = {
    identifier: 'bulkOrganizationEnrichment',
    displayName: 'Bulk Organization Enrichment',
    description: 'Enrich up to 10 companies using their domains',
    intent: 'read',

    props: {
        domains: Property.Array({
            displayName: 'Company Domains (Max 10)',
            required: true,
            itemsType: 'SHORT_TEXT',
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>): Promise<Output> => {
        const res = await fetch('https://api.apollo.io/v1/organizations/bulk_enrich', {
            method: 'POST',
            headers: {
                'X-Api-Key': auth.apiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ domains: propsValue.domains }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(JSON.stringify(data));
        }

        return { organizations: data.organizations };
    },
};

import {Action, integrationFetch} from '@opendashboard-inc/integration-core';

export const getCategories: Action<{}, any[]> = {
    identifier: 'getCategories',
    displayName: 'Get Categories',
    description: 'Retrieve available categories',
    intent: 'read',
    props: {},
    run: async ({ auth }) => {
        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/categories`, {
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`
            },
            errorMessages: {
                default: 'Failed to fetch categories',
            }
        });

        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },
};

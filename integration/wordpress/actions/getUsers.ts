import {Action, integrationFetch} from '@opendashboard-inc/integration-core';

export const getUsers: Action<{}, any[]> = {
    identifier: 'getUsers',
    displayName: 'Get Users',
    description: 'Get a list of users from WordPress',
    intent: 'read',
    props: {},
    run: async ({auth}) => {
        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/users`, {
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`
            }
        });
        return await res.json();
    },
};

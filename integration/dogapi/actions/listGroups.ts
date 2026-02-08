// integration/dogapi/actions/listGroups.ts

import {Action, integrationFetch} from '@opendashboard-inc/integration-core';

interface Input {} // No props
interface Output {
    data: Array<{
        id: string;
        type: string;
        attributes: {
            name: string;
        };
        relationships: {
            breeds: {
                data: Array<{
                    id: string;
                    type: string;
                }>;
            };
        };
    }>;
}

export const listGroups: Action<Input, Output> = {
    identifier: 'listGroups',
    displayName: 'List Groups',
    description: 'Get all breed groups',
    intent: "read",
    props: {},
    run: async () => {
        const res = await integrationFetch('https://dogapi.dog/api/v2/groups', {
            headers: {Accept: 'application/json'},
            errorMessages: {
                default: 'Failed to fetch groups',
            }
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch groups: ${res.statusText}`);
        }

        return await res.json();
    },
};

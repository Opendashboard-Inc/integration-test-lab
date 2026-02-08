// integration/dogapi/actions/listFacts.ts

import {Action, integrationFetch} from '@opendashboard-inc/integration-core';

interface Input {} // No props
interface Output {
    data: Array<{
        id: string;
        type: string;
        attributes: {
            body: string;
        };
    }>;
}

export const listFacts: Action<Input, Output> = {
    identifier: 'listFacts',
    displayName: 'List Facts',
    description: 'Get a list of fun dog facts',
    intent: "read",
    props: {},
    run: async () => {
        const res = await integrationFetch('https://dogapi.dog/api/v2/facts', {
            headers: {Accept: 'application/json'},
            errorMessages: {
                default: 'Failed to fetch facts',
            }
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch facts: ${res.statusText}`);
        }

        return await res.json();
    },
};

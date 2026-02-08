// integration/dogapi/actions/listBreeds.ts

import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {} // No props
interface Output {
    data: Array<{
        id: string;
        type: string;
        attributes: {
            name: string;
            description: string;
            life: { min: number; max: number };
            male_weight: { min: number; max: number };
            female_weight: { min: number; max: number };
            hypoallergenic: boolean;
        };
    }>;
}

export const listBreeds: Action<Input, Output> = {
    identifier: 'listBreeds',
    displayName: 'List Breeds',
    description: 'Get a list of all dog breeds',
    intent: "read",
    props: {},
    run: async () => {
        const res = await integrationFetch('https://dogapi.dog/api/v2/breeds', {
            headers: { Accept: 'application/json' },
            errorMessages: {
                default: 'Failed to fetch breeds',
            }
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch breeds: ${res.statusText}`);
        }

        return await res.json();
    },
};

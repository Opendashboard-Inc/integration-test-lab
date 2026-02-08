// integration/dogapi/actions/getGroupDetails.ts

import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    groupId: string;
}

interface Output {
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
}

export const getGroupDetails: Action<Input, Output> = {
    identifier: 'getGroupDetails',
    displayName: 'Get Group Details',
    description: 'Get detailed info about a specific dog group',
    intent: "read",
    props: {
        groupId: Property.Dropdown({
            displayName: 'Group',
            required: true,
            refreshers: [],
            options: async () => {
                const res = await integrationFetch('https://dogapi.dog/api/v2/groups', {
                    headers: {Accept: 'application/json'},
                    errorMessages: {
                        default: 'Failed to fetch groups',
                    }
                });

                if (!res.ok) {
                    throw new Error(`Failed to fetch groups: ${res.statusText}`);
                }

                const data = await res.json();

                return data.data.map((group: any) => ({
                    label: group.attributes.name,
                    value: group.id,
                }));
            },
        }),
    },
    run: async ({propsValue}) => {
        const groupId = propsValue.groupId;

        const res = await integrationFetch(`https://dogapi.dog/api/v2/groups/${groupId}`, {
            headers: {Accept: 'application/json'},
            errorMessages: {
                default: 'Failed to fetch group details',
            }
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch group details: ${res.statusText}`);
        }

        const data = await res.json();
        return data.data;
    },
};

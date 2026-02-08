import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    sheetId: string;
    matchColumn: string;
    matchValue: string;
    updates: Record<string, string>;
}

interface Output {
    updatedCount: number;
}

export const updateRows: Action<Input, Output> = {
    identifier: 'updateRows',
    displayName: 'Update Rows',
    description: 'Update rows in a Google Sheet matching a value.',
    intent: 'update',

    props: {
        sheetId: Property.ShortText({ displayName: 'Sheet ID', required: true }),
        matchColumn: Property.ShortText({ displayName: 'Match Column', required: true }),
        matchValue: Property.ShortText({ displayName: 'Match Value', required: true }),
        updates: Property.KeyValueArray({ displayName: 'Updates', required: true }),
    },

    run: async ({ propsValue, auth }) => {
        const { sheetId, matchColumn, matchValue, updates } = propsValue;

        const res = await fetch(`https://sheet-api.odashboard.com/sheets/${sheetId}/update`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ matchColumn, matchValue, updates }),
        });

        const json = await res.json();
        return { updatedCount: json.updated };
    },
};

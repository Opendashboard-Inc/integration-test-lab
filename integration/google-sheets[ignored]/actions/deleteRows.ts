import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    sheetId: string;
    matchColumn: string;
    matchValue: string;
}

interface Output {
    deletedCount: number;
}

export const deleteRows: Action<Input, Output> = {
    identifier: 'deleteRows',
    displayName: 'Delete Rows',
    description: 'Delete rows in a Google Sheet matching a value.',
    intent: 'delete',

    props: {
        sheetId: Property.ShortText({ displayName: 'Sheet ID', required: true }),
        matchColumn: Property.ShortText({ displayName: 'Match Column', required: true }),
        matchValue: Property.ShortText({ displayName: 'Match Value', required: true }),
    },

    run: async ({ propsValue, auth }) => {
        const { sheetId, matchColumn, matchValue } = propsValue;

        const res = await fetch(`https://sheet-api.odashboard.com/sheets/${sheetId}/delete`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ matchColumn, matchValue }),
        });

        const json = await res.json();
        return { deletedCount: json.deleted };
    },
};

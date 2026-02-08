import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    sheetId: string;
    rows: Record<string, string>[];
}

interface Output {
    insertedCount: number;
}

export const insertRows: Action<Input, Output> = {
    identifier: 'insertRows',
    displayName: 'Insert Rows',
    description: 'Insert new rows into a Google Sheet.',
    intent: 'create',

    props: {
        sheetId: Property.ShortText({ displayName: 'Sheet ID', required: true }),
        rows: Property.KeyValueArray({ displayName: 'Rows', required: true }),
    },

    run: async ({ propsValue, auth }) => {
        const { sheetId, rows } = propsValue;

        const res = await fetch(`https://sheet-api.odashboard.com/sheets/${sheetId}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ rows }),
        });

        if (!res.ok) throw new Error('Insert failed');
        return { insertedCount: rows.length };
    },
};

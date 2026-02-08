import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    sheetId: string;
    column: string;
    value: string;
}

interface Output {
    row: Record<string, string> | null;
}

export const findRow: Action<Input, Output> = {
    identifier: 'findRow',
    displayName: 'Find Row',
    description: 'Find the first row in a Google Sheet matching a value in a specific column.',
    intent: 'read',

    props: {
        sheetId: Property.ShortText({ displayName: 'Sheet ID', required: true }),
        column: Property.ShortText({ displayName: 'Column Header', required: true }),
        value: Property.ShortText({ displayName: 'Value to Match', required: true }),
    },

    run: async ({ propsValue, auth }) => {
        const { sheetId, column, value } = propsValue;

        const res = await fetch(`https://sheet-api.odashboard.com/sheets/${sheetId}`, {
            headers: { Authorization: `Bearer ${auth.apiKey}` }
        });

        const { headers, rows } = await res.json();

        const colIndex = headers.indexOf(column);
        if (colIndex === -1) return { row: null };

        const match = rows.find((r: any[]) => r[colIndex] === value);
        if (!match) return { row: null };

        const mapped: Record<string, string> = Object.fromEntries(
            headers.map((h: string, i: number) => [h, match[i] || ''])
        );

        return { row: mapped };
    },
};

import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    spreadsheetId: string;
    sheetName: string;
    columnName: string;
    matchValue: string;
}

interface Output {
    rows: Record<string, string>[];
}

export const findRows: Action<Input, Output> = {
    identifier: 'findRows',
    displayName: 'Find Rows',
    description: 'Find all rows where the value in a specific column matches the input.',
    intent: 'read',

    props: {
        spreadsheetId: Property.ShortText({
            displayName: 'Spreadsheet ID',
            description: 'Found in the Google Sheets URL.',
            required: true,
        }),
        sheetName: Property.ShortText({
            displayName: 'Sheet Name',
            required: true,
        }),
        columnName: Property.ShortText({
            displayName: 'Column Name',
            description: 'Case-sensitive column header to search in.',
            required: true,
        }),
        matchValue: Property.ShortText({
            displayName: 'Match Value',
            description: 'Value to match in the specified column.',
            required: true,
        }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>) => {
        const { spreadsheetId, sheetName, columnName, matchValue } = propsValue;

        const response = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}?majorDimension=ROWS`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${auth.accessToken}`,
                },
            }
        );

        const json = await response.json();

        if (!response.ok || !json.values) {
            throw new Error(json.error?.message || 'Failed to fetch sheet data');
        }

        const [headers, ...rows] = json.values;
        const colIndex = headers.indexOf(columnName);
        if (colIndex === -1) {
            throw new Error(`Column "${columnName}" not found in sheet headers`);
        }

        const matchedRows = rows
            .filter((row: string[]) => row[colIndex] === matchValue)
            .map((row: string[]) => {
                const obj: Record<string, string> = {};
                headers.forEach((header: string, i: number) => {
                    obj[header] = row[i] || '';
                });
                return obj;
            });

        return {
            rows: matchedRows,
        };
    },
};

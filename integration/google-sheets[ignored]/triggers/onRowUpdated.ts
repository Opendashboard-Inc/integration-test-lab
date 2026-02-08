import { WebhookTrigger } from '@opendashboard-inc/integration-core';

export const onRowUpdated = WebhookTrigger({
    identifier: 'onRowUpdated',
    displayName: 'On Row Updated',
    description: 'Triggered when a row is updated in a Google Sheet',
    props: {
        sheetId: {
            type: 'SHORT_TEXT',
            displayName: 'Sheet ID',
            required: true,
        },
        tabName: {
            type: 'SHORT_TEXT',
            displayName: 'Sheet Tab Name',
            required: true,
        },
    },

    async onWebhook({ req }) {
        const event = req.body?.event;
        const rowData = req.body?.data;

        if (event === 'row_updated' && rowData) {
            return {
                success: true,
                data: rowData,
            };
        }

        return { success: false };
    },
});


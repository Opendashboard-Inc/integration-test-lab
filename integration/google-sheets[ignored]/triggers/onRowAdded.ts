import { WebhookTrigger } from '@opendashboard-inc/integration-core';

export const onRowAdded = WebhookTrigger({
    identifier: 'onRowAdded',
    displayName: 'On Row Added',
    description: 'Triggered when a new row is added to a Google Sheet',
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

        if (event === 'row_added' && rowData) {
            return {
                success: true,
                data: rowData,
            };
        }

        return { success: false };
    },
});

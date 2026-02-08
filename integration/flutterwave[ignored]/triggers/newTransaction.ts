import { WebhookTrigger } from '@opendashboard-inc/integration-core';

export const newTransactionTrigger = WebhookTrigger({
    identifier: 'newTransaction',
    displayName: 'New Transaction',
    description: 'Triggered when a new transaction event is received from Flutterwave',

    props: {
        status: {
            type: 'STATIC_DROPDOWN',
            displayName: 'Transaction Status',
            description: 'Filter by transaction status',
            required: false,
            options: [
                { label: 'Successful', value: 'successful' },
                { label: 'Failed', value: 'failed' },
                { label: 'Pending', value: 'pending' },
            ],
        },
    },

    async onWebhook({ req, propsValue }) {
        const body = req.body;
        const statusFilter = propsValue.status || 'any';

        const event = body.event;
        const txnStatus = body.data?.status;

        if (
            event === 'charge.completed' &&
            (statusFilter === 'any' || statusFilter === txnStatus)
        ) {
            return {
                success: true,
                data: body,
            };
        }

        return { success: false };
    },
});

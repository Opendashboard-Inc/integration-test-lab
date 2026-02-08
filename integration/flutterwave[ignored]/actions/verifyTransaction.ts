import { Action, Property } from '@opendashboard-inc/integration-core';

interface Input {
    tx_ref: string;
}

interface Output {
    status: string;
    amount: number;
    currency: string;
    customer_email: string;
}

export const verifyTransaction: Action<Input, Output> = {
    identifier: 'verifyTransaction',
    displayName: 'Verify Transaction',
    description: 'Check the status of a Flutterwave transaction',
    intent: 'read',

    props: {
        tx_ref: Property.ShortText({ displayName: 'Transaction Reference', required: true }),
    },

    run: async ({ auth, propsValue }) => {
        const res = await fetch(`https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${propsValue.tx_ref}`, {
            headers: {
                Authorization: `Bearer ${auth.secretKey}`,
            },
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Verification failed');

        return {
            status: json.data.status,
            amount: json.data.amount,
            currency: json.data.currency,
            customer_email: json.data.customer.email,
        };
    },
};

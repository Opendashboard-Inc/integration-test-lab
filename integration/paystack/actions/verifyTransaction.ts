import {Action, IntegrationContext, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    reference: string;
}

// interface Output {
//     status: string;
//     amount: number;
//     currency: string;
//     customerEmail?: string;
//     gatewayResponse?: string;
// }

export const verifyTransaction: Action<Input, any> = {
    identifier: 'verifyTransaction',
    displayName: 'Verify Transaction',
    description: 'Check the status of a Paystack transaction using its reference.',
    intent: 'read',
    props: {
        reference: Property.ShortText({
            displayName: 'Transaction Reference',
            description: 'The unique transaction reference from Paystack',
            required: true,
        }),
    },
    run: async ({auth, propsValue}: IntegrationContext<Input>) => {
        const {reference} = propsValue;
        const response = await integrationFetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to initialize transaction');
        }
        return data.data
    },
};

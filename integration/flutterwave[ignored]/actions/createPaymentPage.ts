import { Action, integrationFetch, Property } from '@opendashboard-inc/integration-core';

interface Input {
    title: string;
    amount: number;
    currency?: string;
    redirect_url?: string;
}

interface Output {
    id: number;
    status: string;
    payment_link: string;
}

export const createPaymentPage: Action<Input, Output> = {
    identifier: 'createPaymentPage',
    displayName: 'Create Payment Page',
    description: 'Create a Flutterwave payment link for collecting payments',
    intent: 'create',

    props: {
        title: Property.ShortText({
            displayName: 'Title',
            required: true,
        }),
        amount: Property.Number({
            displayName: 'Amount (₦)',
            description: 'Amount in Nigerian Naira',
            required: true,
        }),
        currency: Property.ShortText({
            displayName: 'Currency (Optional)',
            defaultValue: 'NGN',
            required: false,
        }),
        redirect_url: Property.ShortText({
            displayName: 'Redirect URL (Optional)',
            required: false,
        }),
    },

    run: async ({ auth, propsValue }) => {
        const { title, amount, currency = 'NGN', redirect_url } = propsValue;

        const body = {
            title,
            amount,
            currency,
            redirect_url,
        };

        const response = await integrationFetch('https://api.flutterwave.com/v3/payment-links', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.secretKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const json = await response.json();

        if (!response.ok) {
            throw new Error(json.message || 'Failed to create Flutterwave payment link');
        }

        // return {
        //     id: json.data.id,
        //     status: json.status,
        //     payment_link: json.data.link,
        // };
        return json;
    },
};

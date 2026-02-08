import { Action, Property, IntegrationContext } from '@opendashboard-inc/integration-core';

interface Input {
    email: string;
    amount: number;
    currency?: string;
    tx_ref?: string;
    redirect_url?: string;
    metadata?: { key: string; value: string }[];
}

interface Output {
    status: string;
    link: string;
    id: number;
    tx_ref: string;
}

export const initializeTransaction: Action<Input, Output> = {
    identifier: 'initializeTransaction',
    displayName: 'Initialize Transaction',
    description: 'Initiates a one-time Flutterwave payment transaction',
    intent: 'create',

    props: {
        email: Property.ShortText({ displayName: 'Customer Email', required: true }),
        amount: Property.Number({ displayName: 'Amount (₦)', required: true }),
        currency: Property.ShortText({ displayName: 'Currency', defaultValue: 'NGN' }),
        tx_ref: Property.ShortText({ displayName: 'Transaction Reference (optional)' }),
        redirect_url: Property.ShortText({ displayName: 'Redirect URL (optional)' }),
        metadata: Property.KeyValueArray({ displayName: 'Metadata (optional)', required: false }),
    },

    run: async ({ auth, propsValue }: IntegrationContext<Input>) => {
        const { email, amount, currency = 'NGN', tx_ref, redirect_url, metadata } = propsValue;

        const meta = metadata ? Object.fromEntries(metadata.map(({ key, value }) => [key, value])) : {};
        const body = {
            email,
            amount,
            currency,
            tx_ref: tx_ref || `ref-${Date.now()}`,
            redirect_url,
            customer: { email },
            meta,
        };

        const response = await fetch('https://api.flutterwave.com/v3/payments', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.secretKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const json = await response.json();
        if (!response.ok) throw new Error(json.message || 'Flutterwave transaction initialization failed');

        return {
            status: json.status,
            link: json.data.link,
            id: json.data.id,
            tx_ref: json.data.tx_ref,
        };
    },
};
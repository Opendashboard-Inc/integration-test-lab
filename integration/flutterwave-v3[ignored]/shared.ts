import {Property, ServiceAuth} from "@opendashboard-inc/integration-core";

export const flutterwaveAuth: ServiceAuth = {
    type: 'custom',
    fields: {
        apiKey: {
            label: 'Secret Key (V3)',
            type: 'password',
            description: 'Find your V3 secret key in your Flutterwave Dashboard under Settings > API Keys.',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch('https://api.flutterwave.com/v3/transactions', {
                headers: {
                    Authorization: `Bearer ${credentials.apiKey}`,
                    'Content-Type': 'application/json',
                },
            });
            return res.ok;
        } catch (err) {
            return false;
        }
    },
}

export const currency = Property.StaticDropdown({
    displayName: 'Currency Code',
    description: 'The transaction currency code. Defaults to your integration currency (usually NGN for Naira).',
    options: [
        { label: 'Nigerian Naira (NGN)', value: 'NGN' },
        { label: 'US Dollar (USD)', value: 'USD' },
        { label: 'Ghanaian Cedi (GHS)', value: 'GHS' },
        { label: 'South African Rand (ZAR)', value: 'ZAR' },
        { label: 'Kenyan Shilling (KES)', value: 'KES' },
        { label: 'West African CFA Franc (XOF)', value: 'XOF' }
    ]
})

export const amount = Property.Number({
    displayName: 'Amount',
    description: 'Amount should be in the subunit of the currency (e.g., kobo for Naira). For example, 1000 for ₦10.00',
})

export const split_code = Property.ShortText({
    displayName: 'Split Code',
    description: 'The split code of the transaction split. e.g. SPL_98WF13Eb3w',
})

export const reference = Property.ShortText({
    displayName: 'Transaction Reference',
    description: 'Unique transaction reference. Only -, ., = and alphanumeric characters allowed. If not provided, Paystack will generate one for you.',
    required: false,
})
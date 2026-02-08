import {Action, IntegrationContext, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {amount, currency, split_code} from "../shared";

interface Input {
    amount: number;
    email: string;
    currency?: string;
    reference?: string;
    callback_url?: string;
    plan?: string;
    invoice_limit?: number;
    metadata?: string;
    split_code?: string;
    subaccount?: string;
    transaction_charge?: string;
    bearer?: string;
}

// interface Output {
//     status: boolean;
//     message: string;
//     authorization_url: string;
//     access_code: string;
//     reference: string;
// }

export const initializeTransaction: Action<Input, any> = {
    identifier: 'initializeTransaction',
    displayName: 'Initialize Transaction',
    description: 'Generate a Paystack payment link to receive one-time payments',
    intent: 'create',
    props: {
        amount,
        email: Property.ShortText({
            displayName: 'Customer Email',
            description: 'Email address of the customer making the payment',
            required: true,
        }),
        currency,
        reference: Property.ShortText({
            displayName: 'Transaction Reference',
            description: 'Unique transaction reference. Only -, ., = and alphanumeric characters allowed. If not provided, Paystack will generate one for you.',
            required: false,
        }),
        callback_url: Property.ShortText({
            displayName: 'Callback URL',
            description: 'URL to redirect to after payment is completed. If not provided, Paystack will use the default integration callback URL.',
            required: false,
        }),
        plan: Property.ShortText({
            displayName: 'Plan Code',
            description: 'If you want to charge a customer for a specific plan, provide the plan code here. If not provided, this will be a one-time payment.',
            required: false,
        }),
        invoice_limit: Property.Number({
            displayName: 'Invoice Limit',
            description: 'Number of times to charge customer during subscription to plan.',
        }),
        metadata: Property.Json({
            displayName: 'Metadata',
            description: 'Stringified JSON object of custom data. Kindly check the Metadata(https://paystack.com/docs/payments/metadata) page for more information.',
            required: false,
        }),
        split_code,
        subaccount: Property.ShortText({
            displayName: 'Subaccount Code',
            description: 'The code for the subaccount that owns the payment. e.g. ACCT_8f4s1eq7ml6rlzj',
        }),
        transaction_charge: Property.Number({
            displayName: 'Transaction Charge',
            description: 'An amount used to override the split configuration for a single split payment. If set, the amount specified goes to the main account regardless of the split configuration.',
        }),
        bearer: Property.StaticDropdown({
            displayName: 'Bearer',
            description: 'The bearer of the transaction. Defaults to "account" for account-based transactions.',
            options: [
                {label: 'Account', value: 'account'},
                {label: 'Subaccount', value: 'subaccount'},
            ],
            defaultValue: 'account',
        })
    },
    run: async ({auth, propsValue}: IntegrationContext<Input>) => {
        let metadata = {}
        if (propsValue.metadata) {
            try {
                metadata = JSON.parse(propsValue.metadata);
            } catch (error) {
                throw new Error('Invalid metadata format. Please provide a valid JSON string.');
            }
        }
        const body = {
            ...propsValue,
            metadata
        };
        const response = await integrationFetch('https://api.paystack.co/transaction/initialize', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to initialize transaction');
        }
        return data.data
    },
    sampleData: {
        "authorization_url": "https://checkout.paystack.com/3ni8kdavz62431k",
        "access_code": "3ni8kdavz62431k",
        "reference": "re4lyvq3s3"
    }
};

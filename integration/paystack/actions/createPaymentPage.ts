import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {amount, currency, split_code} from "../shared";

interface Input {
    name: string;
    description?: string;
    amount?: number;
    currency?: string;
    slug?: string;
    collect_phone?: boolean;
    split_code?: string;
    redirect_url?: string;
    success_message?: string;
    notification_email?: string;
}

export const createPaymentPage: Action<Input, any> = {
    identifier: 'createPaymentPage',
    displayName: 'Create Payment Page',
    description: 'Creates a new Paystack payment page',
    intent: 'create',
    props: {
        name: Property.ShortText({
            displayName: 'Page Name',
            description: 'Name of the payment page',
            required: true,
        }),
        description: Property.LongText({
            displayName: 'Description',
            description: 'Description of the payment page',
        }),
        currency,
        amount,
        slug: Property.ShortText({
            displayName: 'Slug',
            description: 'URL slug you would like to be associated with this page. Page will be accessible at https://paystack.com/pay/[slug]',
        }),
        collect_phone: Property.Switch({
            displayName: 'Collect Phone Number',
            description: 'Specify whether to collect phone numbers on the payment page.',
        }),
        split_code,
        redirect_url: Property.ShortText({
            displayName: 'Redirect URL',
            description: 'If you would like Paystack to redirect someplace upon successful payment, provide the URL here.',
        }),
        success_message: Property.ShortText({
            displayName: 'Success Message',
            description: 'A success message to display to the customer after a successful transaction.',
        }),
        notification_email: Property.ShortText({
            displayName: 'Notification Email',
            description: 'An email address that will receive transaction notifications for this payment page.',
        }),
    },
    run: async ({auth, propsValue}) => {
        const payload: any = propsValue;
        const response = await integrationFetch('https://api.paystack.co/page', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create payment page');
        }
        const url = `https://paystack.com/pay/${data.data.slug}`;
        return {...data.data, url}
    },
    sampleData: {
        "name": "Larry",
        "description": "",
        "amount": 10000,
        "split_code": "SPL_yqSS1FvrBz",
        "integration": 463433,
        "domain": "test",
        "slug": "1got2y8unp",
        "currency": "NGN",
        "type": "payment",
        "collect_phone": false,
        "active": true,
        "published": true,
        "migrate": false,
        "id": 1308510,
        "createdAt": "2023-03-21T11:44:16.412Z",
        "updatedAt": "2023-03-21T11:44:16.412Z"
    }
};

import {Action, IntegrationContext, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    reference: string;
    id: string;
}

export const verifyTransaction: Action<Input, any> = {
    identifier: 'verifyTransaction',
    displayName: 'Verify Transaction',
    description: 'Check the status of a Flutterwave transaction using its reference OR ID.',
    intent: 'read',
    props: {
        reference: Property.ShortText({
            displayName: 'Transaction Reference',
            description: 'The unique transaction reference of the payment. Either the reference or ID is required to verify the transaction.',
        }),
        id: Property.ShortText({
            displayName: 'Transaction ID',
            description: 'This is the transaction unique identifier. Either the reference or ID is required to verify the transaction.',
        }),
    },
    run: async ({auth, propsValue}: IntegrationContext<Input>) => {
        const {reference, id} = propsValue;

        if (!reference && !id) {
            throw new Error('Either reference or id must be provided to verify the transaction');
        }
        const url = reference ? `https://api.flutterwave.com/v3/transactions/verify?tx_ref=${reference}` : `https://api.flutterwave.com/v3/transactions/${id}/verify`;
        const response = await integrationFetch(`https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${reference}`, {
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
    sampleData: {
        "id": 3091255,
        "tx_ref": "DevRef002156",
        "flw_ref": "FLW-MOCK-628ab72b8c2f748015e99ef9428077ef",
        "device_fingerprint": "N/A",
        "amount": 1000,
        "currency": "NGN",
        "charged_amount": 1000,
        "app_fee": 14,
        "merchant_fee": 0,
        "processor_response": "successful",
        "auth_model": "PIN",
        "ip": "52.209.154.143",
        "narration": "CARD Transaction ",
        "status": "successful",
        "payment_type": "card",
        "created_at": "2022-02-01T10:28:27.000Z",
        "account_id": 20937,
        "card": {
            "first_6digits": "553188",
            "last_4digits": "2950",
            "issuer": " CREDIT",
            "country": "NIGERIA NG",
            "type": "MASTERCARD",
            "token": "flw-t1nf-2ce34f257402019c5e3976845185afca-m03k",
            "expiry": "09/32"
        },
        "meta": null,
        "amount_settled": 986,
        "customer": {
            "id": 1507191,
            "name": "Flutterwave Developers",
            "phone_number": "N/A",
            "email": "developers@flutterwavego.com",
            "created_at": "2022-02-01T10:28:27.000Z"
        }
    }
};

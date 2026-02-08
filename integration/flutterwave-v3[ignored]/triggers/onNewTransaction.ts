import {integrationFetch, Property, Trigger} from '@opendashboard-inc/integration-core';


interface TriggerProps {
    customer_email?: number;
    status?: 'successful' | 'failed';
    currency?: string;
}

interface MessageData {
    event: string;
    data: {
        status: string;
        reference: string;
        amount: number;
        currency: string;
        customer?: {
            email?: string;
            name?: string;
        };
    };
}

export const onNewTransaction: Trigger<TriggerProps, MessageData> = {
    identifier: 'onNewTransaction',
    type: 'POLLING',
    displayName: 'On New Transaction',
    description: 'Triggered when a new transaction event is received from Paystack',
    props: {
        customer_email: Property.Number({
            displayName: 'Customer Email',
            description: 'This is the email of the customer who carried out a transaction. You can use this to query the transactions for a single customer.',
        }),
        status: {
            type: 'STATIC_DROPDOWN',
            displayName: 'Transaction Status',
            description: 'Filter transaction by status',
            options: [
                {label: 'Successful', value: 'successful'},
                {label: 'Failed', value: 'failed'},
            ],
        },
        currency: Property.ShortText({
            displayName: 'Currency',
            description: 'This is the specified currency to charge in. All currencies supported by Flutterwave can be passed here.',
            required: false,
            defaultValue: 'NGN',
        })
    },
    onEnabled: async ({store}) => {
        const existing = await store.get('workflow', 'lastReceivedTime');
        if (!existing) {
            await store.set('workflow', 'lastReceivedTime', Date.now());
        }
    },
    run: async ({auth, propsValue, store}) => {
        const lastTimestamp: number = Number(await store.get('workflow', 'lastReceivedTime') || 0);
        const results = await fetchTransactions(auth, propsValue, lastTimestamp);
        await store.set('workflow', 'lastReceivedTime', Date.now());
        return results
    },
    test: async ({auth, propsValue}) => {
        return await fetchTransactions(auth, propsValue);
    }
}

const fetchTransactions = async (auth: any, propsValue: TriggerProps, lastTimestamp: number = 0) => {
    // const perPage = 50;
    let page = 1;
    let results: any[] = [];

    let pageResult: any[] = [];
    let hasMore = false
    do {
        pageResult = [];
        const queryParams: Record<string, any> = {
            ...propsValue,
            page,
            from: lastTimestamp ? new Date(lastTimestamp).toISOString() : new Date(0).toISOString(),
            to: new Date().toISOString(),
        }
        // if (lastTimestamp && lastTimestamp > 0) {
        //     queryParams.from = new Date(lastTimestamp).toISOString();
        // }
        const queryString = new URLSearchParams(queryParams).toString();
        const response = await integrationFetch(`https://api.flutterwave.com/v3/transactions?${queryString}`, {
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
        hasMore = data.meta?.page_info.current_page < data.meta?.page_info.total_pages
        pageResult = data.data;
        results.push(...pageResult);
        page++;
    } while (hasMore);

    return results
}
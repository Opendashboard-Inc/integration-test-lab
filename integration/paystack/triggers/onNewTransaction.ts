import {integrationFetch, Property, Trigger} from '@opendashboard-inc/integration-core';


interface TriggerProps {
    customer?: number;
    terminalid?: string;
    status?: 'success' | 'failed' | 'abandoned';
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
        customer: Property.Number({
            displayName: 'Customer ID',
            description: 'Specify an ID for the customer whose transactions you want to retrieve.',
        }),
        terminalid: Property.ShortText({
            displayName: 'Terminal ID',
            description: 'The Terminal ID for the transactions you want to retrieve',
        }),
        status: {
            type: 'STATIC_DROPDOWN',
            displayName: 'Transaction Status',
            description: 'Filter transaction by status',
            options: [
                {label: 'Success', value: 'success'},
                {label: 'Failed', value: 'failed'},
                {label: 'Abandoned', value: 'abandoned'},
            ],
        },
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
    const perPage = 50;
    let page = 1;
    let results: any[] = [];

    let pageResult: any[] = [];
    // let hasMore = false
    do {
        pageResult = [];
        const queryParams: Record<string, any> = {
            ...propsValue,
            perPage,
            page,
        }
        if (lastTimestamp && lastTimestamp > 0) {
            queryParams.from = new Date(lastTimestamp).toISOString();
        }
        const queryString = new URLSearchParams(queryParams).toString();
        const response = await integrationFetch(`https://api.paystack.co/transaction?${queryString}`, {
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
        // hasMore = !!data.meta?.next || pageResult.length === perPage
        pageResult = data.data;
        results.push(...pageResult);
        page++;
    } while (pageResult.length > 0);

    return results
}
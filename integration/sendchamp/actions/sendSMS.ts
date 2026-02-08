import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

export interface SendSMSInput {
    to: string;
    message: string;
    senderName?: string;
    route?: 'dnd' | 'non_dnd';
}

export interface SendSMSOutput {
    requestId: string;
    status: string;
}

export const sendSMS: Action<SendSMSInput, SendSMSOutput> = {
    identifier: 'sendSMS',
    displayName: 'Send SMS',
    description: 'Send an SMS via Sendchamp.',
    intent: 'create',
    props: {
        to: Property.ShortText({
            displayName: 'To',
            required: true,
            description: 'Recipient phone number separated by commas (in international format, e.g. +234...).',
        }),
        message: Property.LongText({
            displayName: 'Message',
            required: true,
            description: 'The SMS content to send.',
        }),
        senderName: Property.ShortText({
            displayName: 'Sender Name',
            required: true,
            description: 'Sender name (11 characters max).',
        }),
        route: Property.StaticDropdown({
            displayName: 'Route',
            required: true,
            defaultValue: 'dnd',
            options: [
                {label: 'DND', value: 'dnd'},
                {label: 'Non-DND', value: 'non_dnd'},
            ],
        }),
    },
    async run({propsValue, auth}) {
        const {to, message, senderName, route} = propsValue;
        const toList = to.split(',').map(num => num.trim()).filter(Boolean);

        if (!toList.length) throw new Error('At least one recipient phone number is required.');

        const payload: any = {
            to: toList,
            message,
            ...(senderName ? {sender_name: senderName} : {}),
            ...(route ? {route} : {}),
        };

        const res = await integrationFetch('https://api.sendchamp.com/api/v1/sms/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Failed to send SMS.');

        // The response structure:
        // { status: "success", data: { request_id: "xxx", ... } }
        return {
            requestId: data.data?.request_id || '',
            status: data.status || '',
        };
    }
};

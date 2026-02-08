import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

export interface TwilioSendSmsInput {
    from: string;
    to: string;
    body: string;
}

export interface TwilioSendSmsOutput {
    sid: string;
    status: string;
}

export const sendSms: Action<TwilioSendSmsInput, TwilioSendSmsOutput> = {
    identifier: 'sendSms',
    displayName: 'Send SMS',
    description: 'Send an SMS via Twilio.',
    intent: 'create',
    props: {
        from: Property.ShortText({
            displayName: 'From Phone Number',
            description: 'Your Twilio phone number (must be SMS-enabled).',
            required: true,
        }),
        to: Property.ShortText({
            displayName: 'To Phone Number',
            description: 'Recipient phone number in E.164 format (e.g. +15551234567).',
            required: true,
        }),
        body: Property.LongText({
            displayName: 'Message Body',
            description: 'The SMS text message to send.',
            required: true,
        }),
    },
    async run({propsValue, auth}) {
        const {from, to, body} = propsValue;
        const {accountSid, authToken} = auth;

        const params = new URLSearchParams();
        params.append('From', from);
        params.append('To', to);
        params.append('Body', body);

        const res = await integrationFetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
            method: 'POST',
            headers: {
                Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString(),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to send SMS.');

        return {
            sid: data.sid,
            status: data.status,
        };
    }
};

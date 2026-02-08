import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

export interface TwilioSendWhatsappInput {
    from: string;
    to: string;
    body: string;
}

export interface TwilioSendWhatsappOutput {
    sid: string;
    status: string;
}

export const sendWhatsapp: Action<TwilioSendWhatsappInput, TwilioSendWhatsappOutput> = {
    identifier: 'sendWhatsapp',
    displayName: 'Send WhatsApp Message',
    description: 'Send a WhatsApp message via Twilio.',
    intent: 'create',
    props: {
        from: Property.ShortText({
            displayName: 'From WhatsApp Number',
            description: 'Your Twilio WhatsApp-enabled phone number, formatted as whatsapp:+15551234567.',
            required: true,
        }),
        to: Property.ShortText({
            displayName: 'To WhatsApp Number',
            description: 'Recipient WhatsApp number, formatted as whatsapp:+15551234567.',
            required: true,
        }),
        body: Property.LongText({
            displayName: 'Message Body',
            description: 'The WhatsApp message text to send.',
            required: true,
        }),
    },
    async run({ propsValue, auth }) {
        const { from, to, body } = propsValue;
        const { accountSid, authToken } = auth;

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
        if (!res.ok) throw new Error(data.message || 'Failed to send WhatsApp message.');

        return {
            sid: data.sid,
            status: data.status,
        };
    }
};

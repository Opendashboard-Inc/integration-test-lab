import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

export type WhatsAppMessageType = 'text' | 'template';

export interface SendchampWhatsAppInput {
    sender: string;
    recipient: string;
    type: WhatsAppMessageType;
    message?: string;
    templateCode?: string;
    customData?: Record<string, any>;
}

export interface SendchampWhatsAppOutput {
    requestId: string;
    status: string;
}

export const sendWhatsAppMessage: Action<SendchampWhatsAppInput, SendchampWhatsAppOutput> = {
    identifier: 'sendWhatsAppMessage',
    displayName: 'Send WhatsApp Message',
    description: 'Send a WhatsApp message (plain text or template) using Sendchamp.',
    intent: 'create',
    props: {
        sender: Property.ShortText({
            displayName: 'Sender Phone Number',
            description: 'The WhatsApp-enabled phone number sending the message (in international format, e.g. 2348120...).',
            required: true,
        }),
        recipient: Property.ShortText({
            displayName: 'Recipient Phone Number',
            description: 'The WhatsApp-enabled recipient phone number (in international format, e.g. 2349039...).',
            required: true,
        }),
        type: Property.StaticDropdown({
            displayName: 'Message Type',
            description: 'Choose between sending a plain text or a template message.',
            required: true,
            defaultValue: 'text',
            options: [
                { label: 'Text', value: 'text' },
                { label: 'Template', value: 'template' },
            ],
        }),
        message: Property.LongText({
            displayName: 'Text Message',
            description: 'The message text to send (required if type is "text").',
            required: false,
            visibleIf: { key: 'type', equals: 'text' },
        }),
        templateCode: Property.ShortText({
            displayName: 'Template Code',
            description: 'Template code for the WhatsApp template message (required if type is "template").',
            required: false,
            visibleIf: { key: 'type', equals: 'template' },
        }),
        customData: Property.Json({
            displayName: 'Custom Data',
            description: 'Data for template variables as a key-value object (required if type is "template").',
            required: false,
            visibleIf: { key: 'type', equals: 'template' },
        }),
    },
    async run({ propsValue, auth }) {
        const { sender, recipient, type, message, templateCode, customData } = propsValue;

        let payload: any = {
            sender,
            recipient,
            type,
        };

        if (type === 'text') {
            if (!message) throw new Error('Message is required when type is "text".');
            payload.message = message;
        } else if (type === 'template') {
            if (!templateCode) throw new Error('Template Code is required when type is "template".');
            payload.template_code = templateCode;
            if (!customData) throw new Error('Custom Data is required when type is "template".');
            payload.custom_data = customData;
        }

        const res = await integrationFetch('https://api.sendchamp.com/api/v1/whatsapp/message/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Failed to send WhatsApp message.');

        return {
            requestId: data.data?.request_id || '',
            status: data.status || '',
        };
    }
};

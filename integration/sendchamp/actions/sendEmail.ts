import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

export interface SendchampSendEmailInput {
    from: string;
    fromName?: string;
    to: string; // comma-separated
    toName?: string; // optional single name for all
    subject: string;
    body: string;
    bodyType?: 'text/plain' | 'text/html';
    replyTo?: string;
    replyToName?: string;
}

export interface SendchampSendEmailOutput {
    requestId: string;
    status: string;
}

export const sendEmail: Action<SendchampSendEmailInput, SendchampSendEmailOutput> = {
    identifier: 'sendEmail',
    displayName: 'Send Email',
    description: 'Send an email using Sendchamp.',
    intent: 'create',
    props: {
        from: Property.ShortText({
            displayName: 'From Email',
            description: 'The email address of the sender.',
            required: true,
        }),
        fromName: Property.ShortText({
            displayName: 'From Name',
            description: 'The display name of the sender (optional).',
            required: false,
        }),
        to: Property.ShortText({
            displayName: 'To',
            description: 'Recipient email addresses separated by commas.',
            required: true,
        }),
        toName: Property.ShortText({
            displayName: 'To Name',
            description: 'Display name for all recipients (optional).',
            required: false,
        }),
        subject: Property.ShortText({
            displayName: 'Subject',
            description: 'The subject line of the email.',
            required: true,
        }),
        body: Property.LongText({
            displayName: 'Body',
            description: 'The main content of the email (HTML or plain text).',
            required: true,
        }),
        bodyType: Property.StaticDropdown({
            displayName: 'Body Type',
            description: 'Choose whether the body is HTML or plain text.',
            required: false,
            defaultValue: 'text/html',
            options: [
                {label: 'HTML', value: 'text/html'},
                {label: 'Plain Text', value: 'text/plain'},
            ],
        }),
        replyTo: Property.ShortText({
            displayName: 'Reply-To Email',
            description: 'The email address for replies (optional).',
            required: false,
        }),
        replyToName: Property.ShortText({
            displayName: 'Reply-To Name',
            description: 'Display name for the reply-to address (optional).',
            required: false,
        }),
        // Attachments are advanced and can be added if needed
    },
    async run({propsValue, auth}) {
        const {
            from, fromName, to, toName, subject, body, bodyType = 'text/html',
            replyTo, replyToName,
        } = propsValue;

        // Prepare recipients array
        const toList = to.split(',').map(e => e.trim()).filter(Boolean).map(email => ({
            email,
            ...(toName ? {name: toName} : {}),
        }));

        const payload: any = {
            subject,
            to: toList,
            from: {
                email: from,
                ...(fromName ? {name: fromName} : {}),
            },
            ...(replyTo ? {
                reply_to: {
                    email: replyTo,
                    ...(replyToName ? {name: replyToName} : {}),
                }
            } : {}),
            message_body: {
                type: bodyType,
                value: body,
            },
            // ...(attachments ? { attachments } : {}),
        };

        const res = await integrationFetch('https://api.sendchamp.com/api/v1/email/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || 'Failed to send email.');

        return {
            requestId: data.data?.request_id || '',
            status: data.status || '',
        };
    }
};

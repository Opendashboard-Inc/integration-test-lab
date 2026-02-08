import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

export interface SendEmailInput {
    from: string;
    fromName: string;
    to: string;
    subject: string;
    contentType: string;
    content: string;
    cc?: string;
    bcc?: string;
    replyTo?: string;
    htmlContent?: string;
}

export interface SendEmailOutput {
    messageId: string;
}

export const sendEmail: Action<SendEmailInput, SendEmailOutput> = {
    identifier: 'sendEmail',
    displayName: 'Send Email',
    description: 'Send one or more emails via SendGrid.',
    intent: 'create',
    props: {
        from: Property.ShortText({
            displayName: 'From Email',
            description: 'Sender email address. This must be a verified sender in your SendGrid account.',
            required: true
        }),
        fromName: Property.ShortText({
            displayName: 'From Name',
            description: 'Name of the sender. This will appear in the "From" field of the email.',
        }),
        to: Property.ShortText({
            displayName: 'To',
            required: true,
            description: 'Recipient email addresses separated by commas.',
        }),
        contentType: Property.StaticDropdown({
            displayName: 'Content Type',
            required: true,
            defaultValue: 'text',
            options: [
                {label: 'Plain Text', value: 'text'},
                {label: 'HTML', value: 'html'},
            ],
        }),
        subject: Property.ShortText({
            displayName: 'Subject',
            required: true,
            description: 'Email subject line.'
        }),
        content: Property.LongText({
            displayName: 'Plain Text Content',
            description: 'Content of the email in plain text format. ',
            required: true,
            visibleIf: {key: 'contentType', equals: 'text'},
        }),
        htmlContent: Property.LongText({
            displayName: 'HTML Content',
            description: 'Content of the email in HTML format.',
            required: true,
            visibleIf: {key: 'contentType', equals: 'html'},
        }),
        cc: Property.ShortText({
            displayName: 'CC',
            description: 'Optional email addresses to copy (comma-separated)',
            required: false,
        }),
        bcc: Property.ShortText({
            displayName: 'BCC',
            description: 'Optional email addresses to blind copy (comma-separated)',
            required: false,
        }),
        replyTo: Property.ShortText({displayName: 'Reply-To', required: false}),
    },
    async run({propsValue, auth}) {
        const {
            from,
            fromName,
            to,
            subject,
            contentType,
            content,
            htmlContent,
            cc,
            bcc,
            replyTo,
        } = propsValue;

        // Parse recipient fields
        const toEmails = to.split(',').map(e => e.trim()).filter(Boolean).map(email => ({email}));
        const ccEmails = cc
                         ? cc.split(',').map(e => e.trim()).filter(Boolean).map(email => ({email}))
                         : undefined;
        const bccEmails = bcc
                          ? bcc.split(',').map(e => e.trim()).filter(Boolean).map(email => ({email}))
                          : undefined;

        if (!toEmails.length) throw new Error('At least one recipient is required.');

        // Content type handling
        let contentArray;
        if (contentType === 'text') {
            if (!content) throw new Error('Plain text content is required.');
            contentArray = [{type: 'text/plain', value: content}];
        } else {
            if (!htmlContent) throw new Error('HTML content is required.');
            contentArray = [{type: 'text/html', value: htmlContent}];
        }

        const personalizations: any = {
            to: toEmails,
            ...(ccEmails?.length ? {cc: ccEmails} : {}),
            ...(bccEmails?.length ? {bcc: bccEmails} : {}),
        };

        // Construct from object with optional name
        const fromObj: { email: string; name?: string } = {email: from};
        if (fromName) fromObj.name = fromName;

        const body: any = {
            personalizations: [personalizations],
            from: fromObj,
            subject,
            content: contentArray,
            ...(replyTo ? {reply_to: {email: replyTo}} : {}),
        };

        const res = await integrationFetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(await res.text());

        const messageId = res.headers.get('x-message-id');
        if (!messageId) throw new Error('No messageId returned by SendGrid.');

        return {messageId};
    }
};

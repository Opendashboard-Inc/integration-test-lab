import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

export interface SendTemplateEmailInput {
    from: string;
    fromName?: string;
    to: string;
    templateId: string;
    dynamicTemplateData?: Record<string, any>;
    cc?: string;
    bcc?: string;
    replyTo?: string;
    subject?: string;
}

export interface SendTemplateEmailOutput {
    messageId: string;
}

export const sendTemplateEmail: Action<SendTemplateEmailInput, SendTemplateEmailOutput> = {
    identifier: 'sendTemplateEmail',
    displayName: 'Send Template Email',
    description: 'Send an email using a SendGrid dynamic template.',
    intent: 'create',
    props: {
        from: Property.ShortText({ displayName: 'From Email', required: true }),
        fromName: Property.ShortText({ displayName: 'From Name', required: false }),
        to: Property.ShortText({
            displayName: 'To',
            required: true,
            description: 'Recipient email addresses separated by commas.',
        }),
        templateId: Property.ShortText({ displayName: 'Template ID', required: true }),
        dynamicTemplateData: Property.Json({
            displayName: 'Dynamic Template Data',
            description: 'Data for template variables (JSON).',
            required: false,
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
        replyTo: Property.ShortText({ displayName: 'Reply-To', required: false }),
        subject: Property.ShortText({
            displayName: 'Subject',
            description: 'Optional. Will override template subject if set.',
            required: false,
        }),
    },
    async run({ propsValue, auth }) {
        const {
            from,
            fromName,
            to,
            templateId,
            dynamicTemplateData,
            cc,
            bcc,
            replyTo,
            subject,
        } = propsValue;

        // Parse recipients
        const toEmails = to.split(',').map(e => e.trim()).filter(Boolean).map(email => ({ email }));
        const ccEmails = cc
                         ? cc.split(',').map(e => e.trim()).filter(Boolean).map(email => ({ email }))
                         : undefined;
        const bccEmails = bcc
                          ? bcc.split(',').map(e => e.trim()).filter(Boolean).map(email => ({ email }))
                          : undefined;

        if (!toEmails.length) throw new Error('At least one recipient is required.');

        // Build from object with optional name
        const fromObj: { email: string; name?: string } = { email: from };
        if (fromName) fromObj.name = fromName;

        // Personalization
        const personalization: any = {
            to: toEmails,
            ...(ccEmails?.length ? { cc: ccEmails } : {}),
            ...(bccEmails?.length ? { bcc: bccEmails } : {}),
            ...(dynamicTemplateData ? { dynamic_template_data: dynamicTemplateData } : {}),
            ...(subject ? { subject } : {}),
        };

        const body: any = {
            personalizations: [personalization],
            from: fromObj,
            template_id: templateId,
            ...(replyTo ? { reply_to: { email: replyTo } } : {}),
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

        return { messageId };
    }
};

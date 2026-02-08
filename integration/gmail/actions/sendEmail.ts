import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

import {labelIds} from '../common';

function sanitizeInvisible(str: string): string {
    return str.replace(/[\u200B-\u200D\uFEFF]/g, '');
}

function encodeHeaderQ(str: string): string {
    const buf = Buffer.from(str, 'utf-8');
    const qp = buf.toString('hex').replace(/(..)/g, '=$1').toUpperCase().replace(/=20/g, '_');
    return `=?UTF-8?Q?${qp}?=`;
}

interface Input {
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    body: string;
    isHtml?: boolean;
    attachments?: string[];
    labelIds?: string[];
    sendImmediately?: boolean;
    inReplyTo?: string;
    replyTo?: string;
}

interface Output {
    messageId: string;
}

export const sendEmail: Action<Input, Output> = {
    identifier: 'sendEmail',
    displayName: 'Send Email',
    description: 'Send or draft an email from your Gmail account, with support for replies, attachments, labels, and headers.',
    intent: 'create',
    props: {
        to: Property.ShortText({
            displayName: 'To',
            description: 'Recipient email address (e.g., user@example.com)',
            required: true,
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
        subject: Property.ShortText({
            displayName: 'Subject',
            description: 'Subject line of the email',
            required: true,
        }),
        body: Property.LongText({
            displayName: 'Body',
            description: 'Email content. Use HTML if "Send as HTML" is enabled.',
            required: true,
        }),
        isHtml: Property.Switch({
            displayName: 'Send as HTML',
            description: 'If enabled, email body will be sent as HTML.',
            defaultValue: false,
        }),
        replyTo: Property.ShortText({
            displayName: 'Reply-To (Optional)',
            description: 'Custom reply-to email address',
            required: false,
        }),
        inReplyTo: Property.ShortText({
            displayName: 'In-Reply-To Message ID',
            description: 'Message ID this email is replying to (used to thread replies)',
            required: false,
        }),
        attachments: Property.Array({
            displayName: 'Attachment URLs',
            description: 'List of file URLs to download and attach',
            required: false,
        }),
        sendImmediately: Property.Switch({
            displayName: 'Send Immediately',
            description: 'If disabled, creates a draft instead of sending immediately',
            defaultValue: true,
        }),
        labelIds,
    },

    run: async ({propsValue, auth, log}) => {
        const {
            to, cc, bcc, subject, body, isHtml,
            replyTo, inReplyTo, attachments = [],
            labelIds = [], sendImmediately = true,
        } = propsValue;

        const boundary = `boundary_${Date.now()}`;
        const lines: string[] = [];

        lines.push(`To: ${sanitizeInvisible(to)}`);
        if (cc) lines.push(`Cc: ${cc}`);
        if (bcc) lines.push(`Bcc: ${bcc}`);
        if (replyTo) lines.push(`Reply-To: ${replyTo}`);
        if (inReplyTo) lines.push(`In-Reply-To: ${inReplyTo}`);
        lines.push(`Subject: ${encodeHeaderQ(subject)}`);
        lines.push(`MIME-Version: 1.0`);
        lines.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
        lines.push('');

        lines.push(`--${boundary}`);
        lines.push(`Content-Type: ${isHtml ? 'text/html' : 'text/plain'}; charset="UTF-8"`);
        lines.push('Content-Transfer-Encoding: 7bit');
        lines.push('');
        lines.push(body);
        lines.push('');

        for (const url of attachments) {
            const response = await fetch(url);
            const buffer = Buffer.from(await response.arrayBuffer());
            const contentBase64 = buffer.toString('base64');
            const filename = url.split('/').pop()?.split('?')[0] || 'attachment';
            const mimeType = response.headers.get('content-type') || 'application/octet-stream';

            lines.push(`--${boundary}`);
            lines.push(`Content-Type: ${mimeType}; name="${filename}"`);
            lines.push('Content-Transfer-Encoding: base64');
            lines.push(`Content-Disposition: attachment; filename="${filename}"`);
            lines.push('');
            lines.push(contentBase64);
            lines.push('');
        }

        lines.push(`--${boundary}--`);

        const rawMessage = Buffer.from(lines.join('\r\n'))
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        const endpoint = sendImmediately
                         ? 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'
                         : 'https://gmail.googleapis.com/gmail/v1/users/me/drafts';

        const payload = sendImmediately ?
            {raw: rawMessage, labelIds: labelIds.length ? labelIds : undefined} :
            {
                message: {raw: rawMessage}, // ✅ No labelIds for drafts
            };

        let res
        try {
            res = await integrationFetch(endpoint, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
        } catch (e) {
            log('Integration failed', {
                error: e,
                lines,
                payload,
                propsValue
            });
            throw e;
        }

        const data = await res.json();
        const messageId = sendImmediately ? data.id : data.message?.id;

        if (labelIds.length > 0) {
            await integrationFetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${auth.access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({addLabelIds: labelIds}),
                }
            );
        }
        return {
            messageId: data.id,
        };
    },
};

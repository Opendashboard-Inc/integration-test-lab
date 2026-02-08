import {integrationFetch, Property, Trigger,} from '@opendashboard-inc/integration-core';
import {labelIds} from '../common';

interface TriggerProps {
    labelIds?: string[];
    query?: string;
    from?: string;
    to?: string;
    subject?: string;
    hasWords?: string;
    negateWords?: string;
}

interface MessageData {
    id: string;
    threadId: string;
    subject?: string;
    from?: string;
    to?: string;
    cc?: string;
    bcc?: string;
    snippet?: string;
    body: string;
    rawHeaders: Record<string, string>;
    internalDate: number;
    attachments?: {
        filename: string;
        mimeType?: string;
        attachmentId: string;
    }[];
}

export const onEmailReceived: Trigger<TriggerProps, MessageData> = {
    identifier: 'onEmailReceived',
    displayName: 'On Email Received',
    description: 'Trigger when a new email is received, filtered by optional labels or search query.',
    type: 'POLLING',
    props: {
        labelIds,
        query: Property.ShortText({
            displayName: 'Search Query',
            description: 'Raw Gmail search query (e.g., "is:unread")',
            required: false,
        }),
        from: Property.ShortText({
            displayName: 'From Address',
            description: 'Only trigger for emails from this sender (e.g., john@example.com)',
            required: false,
        }),
        to: Property.ShortText({
            displayName: 'To Address',
            description: 'Only trigger for emails sent to this address',
            required: false,
        }),
        subject: Property.ShortText({
            displayName: 'Subject Contains',
            description: 'Only trigger emails whose subject contains this phrase or word',
            required: false,
        }),
        hasWords: Property.ShortText({
            displayName: 'Must Contain Words',
            description: 'Space-separated words that must be in the email',
            required: false,
        }),
        negateWords: Property.ShortText({
            displayName: 'Must Not Contain Words',
            description: 'Space-separated words that must not be in the email',
            required: false,
        }),
    },


    onEnabled: async ({store}) => {
        const existing = await store.get('workflow', 'lastReceivedTime');
        if (!existing) {
            await store.set('workflow', 'lastReceivedTime', Date.now());
        }
    },

    run: async ({auth, propsValue, store}) => {
        const lastTimestamp: number = Number(await store.get('workflow', 'lastReceivedTime') || 0);
        const results = await fetchMessages(auth.access_token, propsValue, lastTimestamp);

        const newest = results.reduce((max, m) => Math.max(max, m.internalDate), lastTimestamp);
        if (newest > lastTimestamp) {
            await store.set('workflow', 'lastReceivedTime', newest);
        }

        return results;
    },

    test: async ({auth, propsValue}) => {
        return await fetchMessages(auth.access_token, propsValue, null);
    },
};

// ---- Helper ----

async function fetchMessages(
    access_token: string,
    propsValue: TriggerProps,
    after: number | null
): Promise<MessageData[]> {
    const {labelIds = [], query, from, to, subject, hasWords, negateWords} = propsValue;
    const maxTotal = 100;
    const results: MessageData[] = [];
    let pageToken: string | undefined;

    const builtQuery = [
        query,
        from ? `from:${from}` : '',
        to ? `to:${to}` : '',
        subject ? `subject:${subject}` : '',
        hasWords || '',
        negateWords ? `-${negateWords.split(' ').join(' -')}` : '',
        after ? `after:${Math.floor(after / 1000)}` : '',
    ].filter(Boolean).join(' ');

    let fetched = 0;

    do {
        const searchParams = new URLSearchParams();
        searchParams.set('maxResults', maxTotal.toString());
        if (builtQuery) searchParams.set('q', builtQuery);
        if (pageToken) searchParams.set('pageToken', pageToken);
        for (const labelId of labelIds) {
            searchParams.append('labelIds', labelId);
        }

        const listRes = await integrationFetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages?${searchParams.toString()}`,
            {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            }
        );

        const listData = await listRes.json();
        const messages = listData.messages || [];
        pageToken = listData.nextPageToken;

        for (const {id} of messages) {
            const fullRes = await integrationFetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
                {
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                    },
                }
            );

            const full = await fullRes.json();
            const internalDate = Number(full.internalDate);

            const headers = Object.fromEntries(
                (full.payload.headers || []).map((h: any) => [h.name.toLowerCase(), h.value])
            );

            const attachments: MessageData['attachments'] = [];
            const extractBody = (part: any): string => {
                if (part.parts) return part.parts.map(extractBody).join('\n');
                if (part.filename && part.body?.attachmentId) {
                    attachments.push({
                        filename: part.filename,
                        mimeType: part.mimeType,
                        attachmentId: part.body.attachmentId,
                    });
                }
                if (part.body?.data) {
                    return Buffer.from(part.body.data, 'base64').toString('utf-8');
                }
                return '';
            };

            results.push({
                id: full.id,
                threadId: full.threadId,
                subject: headers['subject'],
                from: headers['from'],
                to: headers['to'],
                cc: headers['cc'],
                bcc: headers['bcc'],
                snippet: full.snippet,
                body: extractBody(full.payload),
                rawHeaders: headers,
                internalDate,
                attachments,
            });

            if (fetched >= maxTotal) {
                pageToken = undefined;
                break;
            }
        }
    } while (pageToken);

    return results;
}

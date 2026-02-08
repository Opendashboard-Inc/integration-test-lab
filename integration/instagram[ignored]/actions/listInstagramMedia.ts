import {Action, Property, integrationFetch} from '@opendashboard-inc/integration-core';
import {instagramAccountId} from '../common';

interface Input {
    instagramAccountId: string;
    limit?: number;
}

interface Output {
    id: string;
    media_type: string;
    media_url: string;
    caption?: string;
    timestamp?: string;
    permalink?: string;
}

export const listInstagramMedia: Action<Input, Output[]> = {
    identifier: 'listInstagramMedia',
    displayName: 'List Instagram Media',
    description: 'Retrieve recent media from an Instagram Business account.',
    props: {
        instagramAccountId,
        limit: Property.Number({
            displayName: 'Limit',
            required: false,
            defaultValue: 10,
            description: 'Number of posts to fetch (max 100).',
        }),
    },

    run: async ({auth, propsValue}) => {
        const {instagramAccountId, limit = 10} = propsValue;

        const url = new URL(`https://graph.facebook.com/v17.0/${instagramAccountId}/media`);
        url.searchParams.set('fields', 'id,media_type,media_url,caption,timestamp,permalink');
        url.searchParams.set('limit', String(limit));

        const res = await integrationFetch(url.toString(), {
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });

        const data = await res.json();
        return data.data || [];
    },
};

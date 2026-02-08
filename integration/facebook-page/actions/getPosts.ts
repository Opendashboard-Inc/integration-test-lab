import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {getPageAccessToken, pageId} from "../common";

interface Input {
    limit?: number;
    pageId: string
}

interface Output {
    data: Array<{
        id: string;
        message?: string;
        created_time: string;
        permalink_url?: string;
    }>;
}

export const getPosts: Action<Input, Output> = {
    identifier: 'getPosts',
    displayName: 'Get Posts',
    description: 'Fetch recent posts from your Facebook Page',
    intent: "read",
    props: {
        pageId,
        limit: Property.Number({
            displayName: 'Limit',
            description: 'Maximum number of posts to retrieve',
            required: false,
            defaultValue: 10,
        }),
    },
    run: async ({auth, propsValue, store}) => {
        const pageId = propsValue.pageId

        const pageAccessToken = await getPageAccessToken(auth.access_token, pageId, store);


        const fields = ['id', 'message', 'created_time', 'permalink_url'].join(',');
        const limit = propsValue.limit || 10;

        const res = await integrationFetch(`https://graph.facebook.com/v17.0/${pageId}/posts?fields=${fields}&limit=${limit}&access_token=${pageAccessToken}`);

        return await res.json();
    },
};

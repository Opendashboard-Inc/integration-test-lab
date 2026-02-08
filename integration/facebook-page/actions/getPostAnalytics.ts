import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {pageId} from "../common";

interface Input {
    postId: string;
}

interface Output {
    [metric: string]: any;
}

export const getPostAnalytics: Action<Input, Output> = {
    identifier: 'getPostAnalytics',
    displayName: 'Get Post Analytics',
    description: 'Retrieve engagement metrics for a Facebook Page post',
    intent: "read",
    props: {
        pageId,
        postId: Property.ShortText({
            displayName: 'Post ID',
            description: 'The ID of the Facebook Page post',
            required: true,
        }),
    },
    run: async ({auth, propsValue}) => {
        const {postId} = propsValue;
        const metrics = [
            'post_impressions',
            'post_reactions_by_type_total',
            'post_engaged_users',
            'post_clicks',
            'post_video_views',
            'post_shares',
        ];

        const res = await integrationFetch(`https://graph.facebook.com/v17.0/${postId}/insights?metric=${metrics.join(',')}&access_token=${auth.access_token}`);

        const json = await res.json();

        const output: Record<string, any> = {};
        for (const entry of json.data || []) {
            output[entry.name] = entry.values?.[0]?.value ?? null;
        }

        return output;
    },
};

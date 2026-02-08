import {Action, Property, integrationFetch} from '@opendashboard-inc/integration-core';
import {instagramAccountId} from '../common';

interface Input {
    instagramAccountId: string;
    mediaId: string;
    metrics?: string[];
}

type Output = Record<string, number>;

export const getInstagramInsights: Action<Input, Output> = {
    identifier: 'getInstagramInsights',
    displayName: 'Get Instagram Post Insights',
    description: 'Fetch insights for a specific Instagram post (media ID).',
    props: {
        instagramAccountId,
        mediaId: Property.ShortText({
            displayName: 'Media ID',
            required: true,
            description: 'The ID of the Instagram media post.',
        }),
        metrics: Property.StaticDropdown({
            displayName: 'Metrics to Fetch',
            required: false,
            multiple: true,
            description: 'If left empty, all available metrics will be returned.',
            options: [
                {label: 'Impressions', value: 'impressions'},
                {label: 'Reach', value: 'reach'},
                {label: 'Engagement', value: 'engagement'},
                {label: 'Saved', value: 'saved'},
                {label: 'Likes', value: 'likes'},
                {label: 'Comments', value: 'comments'},
            ],
        }),
    },

    run: async ({auth, propsValue}) => {
        const {mediaId, metrics} = propsValue;

        const metricList = metrics?.length
                           ? metrics.join(',')
                           : 'impressions,reach,engagement,saved,likes,comments';

        const url = `https://graph.facebook.com/v17.0/${mediaId}/insights?metric=${metricList}`;

        const res = await integrationFetch(url, {
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });

        const data = await res.json();

        const result: Record<string, number> = {};
        for (const metric of data.data || []) {
            result[metric.name] = metric.values?.[0]?.value || 0;
        }

        return result;
    },
};

import {Action, integrationFetch} from '@opendashboard-inc/integration-core';

interface Input {}

interface Output {
    channelId: string;
    title: string;
    views: number;
    subscribers: number;
    videos: number;
    hiddenSubscribers: boolean;
}

export const getChannelAnalytics: Action<Input, Output> = {
    identifier: 'getChannelAnalytics',
    displayName: 'Get Channel Analytics',
    description: 'View basic analytics such as views, subscribers, and video count.',
    props: {},
intent: 'read',
    run: async ({auth}) => {
        const res = await integrationFetch(
            'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        const json = await res.json();
        const channel = json.items?.[0];

        if (!channel) throw new Error('Channel not found');

        return {
            channelId: channel.id,
            title: channel.snippet.title,
            views: parseInt(channel.statistics.viewCount || '0', 10),
            subscribers: parseInt(channel.statistics.subscriberCount || '0', 10),
            videos: parseInt(channel.statistics.videoCount || '0', 10),
            hiddenSubscribers: channel.statistics.hiddenSubscriberCount || false,
        };
    },
};

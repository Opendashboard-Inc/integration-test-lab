import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {channelId} from '../common';

interface Input {
    channelId: string;
    maxResults?: number;
}

interface Output {
    videos: Array<{
        id: string;
        title: string;
        publishedAt: string;
        thumbnailUrl: string;
    }>;
}

export const listVideos: Action<Input, Output> = {
    identifier: 'listVideos',
    displayName: 'List Channel Videos',
    description: 'Retrieve a list of videos from a YouTube channel.',
    intent: 'read',
    props: {
        channelId,
        maxResults: Property.Number({
            displayName: 'Max Results',
            required: false,
            defaultValue: 10,
            description: 'Maximum number of videos to return.',
        }),
    },

    run: async ({auth, propsValue}) => {
        const max = propsValue.maxResults || 10;
        const res = await integrationFetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${propsValue.channelId}&type=video&maxResults=${max}`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        const data = await res.json();

        const videos = (data.items || []).map((item: any) => ({
            id: item.id.videoId,
            title: item.snippet.title,
            publishedAt: item.snippet.publishedAt,
            thumbnailUrl: item.snippet.thumbnails?.default?.url || '',
        }));

        return {videos};
    },
};

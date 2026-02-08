import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {extractVideoId} from "../common";

interface Input {
    videoId: string; // Can be actual ID or full URL
}

interface Output {
    id: string;
    title: string;
    description: string;
    publishedAt: string;
    views: number;
    likes: number;
    comments: number;
    privacy: string;
}


export const getVideoDetails: Action<Input, Output> = {
    identifier: 'getVideoDetails',
    displayName: 'Get Video Details',
    description: 'Fetch metadata and statistics for a YouTube video. You can provide either a YouTube video ID or a video URL.',
    intent: 'read',
    props: {
        videoId: Property.ShortText({
            displayName: 'Video ID or URL',
            required: true,
        }),
    },

    run: async ({auth, propsValue}) => {
        const id = extractVideoId(propsValue.videoId);

        const res = await integrationFetch(
            `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status&id=${id}`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        const data = await res.json();
        const video = data.items?.[0];

        if (!video) throw new Error('Video not found');

        return {
            id: video.id,
            title: video.snippet.title,
            description: video.snippet.description,
            publishedAt: video.snippet.publishedAt,
            views: parseInt(video.statistics.viewCount || '0', 10),
            likes: parseInt(video.statistics.likeCount || '0', 10),
            comments: parseInt(video.statistics.commentCount || '0', 10),
            privacy: video.status.privacyStatus,
        };
    },
};

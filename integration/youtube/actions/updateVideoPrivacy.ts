import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {privacyStatus, extractVideoId} from '../common';

interface Input {
    videoId: string;
    newPrivacy: 'public' | 'unlisted' | 'private';
}

interface Output {
    success: boolean;
}

export const updateVideoPrivacy: Action<Input, Output> = {
    identifier: 'updateVideoPrivacy',
    displayName: 'Update Video Privacy',
    description: 'Change the privacy status of a YouTube video. You can provide either a video ID or a YouTube video URL.',
    intent: 'update',
    props: {
        videoId: Property.ShortText({
            displayName: 'Video ID or URL',
            required: true,
        }),
        newPrivacy: {
            ...privacyStatus,
            displayName: 'New Privacy Status',
        },
    },

    run: async ({auth, propsValue}) => {
        const id = extractVideoId(propsValue.videoId);

        const res = await integrationFetch(
            'https://www.googleapis.com/youtube/v3/videos?part=status',
            {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id,
                    status: {
                        privacyStatus: propsValue.newPrivacy,
                    },
                }),
            }
        );

        return {success: res.ok};
    },
};

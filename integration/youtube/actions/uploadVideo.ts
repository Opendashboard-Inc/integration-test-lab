import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import FormData from 'form-data';
import {channelId, privacyStatus} from '../common';

interface Input {
    channelId: string;
    title: string;
    description?: string;
    privacy: 'public' | 'private' | 'unlisted';
    sourceType: 'base64' | 'url';
    videoUrl?: string;
    videoBase64?: string;
}

interface Output {
    videoId: string;
    videoUrl: string;
}

export const uploadVideo: Action<Input, Output> = {
    identifier: 'uploadVideo',
    displayName: 'Upload Video',
    description: 'Upload a video to your YouTube channel.',
    intent: 'update',
    props: {
        channelId,
        title: Property.ShortText({
            displayName: 'Video Title',
            required: true,
        }),
        description: Property.LongText({
            displayName: 'Description',
            required: false,
        }),
        privacy: privacyStatus,
        sourceType: Property.StaticDropdown({
            displayName: 'Source Type',
            required: true,
            defaultValue: 'url',
            options: [
                {label: 'Remote URL', value: 'url'},
                {label: 'Base64', value: 'base64'},
            ],
        }),
        videoUrl: Property.ShortText({
            displayName: 'Video URL',
            required: true,
            visibleIf: {key: 'sourceType', equals: 'url'},
        }),
        videoBase64: Property.LongText({
            displayName: 'Video Base64',
            required: true,
            visibleIf: {key: 'sourceType', equals: 'base64'},
        }),
    },

    run: async ({auth, propsValue}) => {
        const {
            title,
            description,
            privacy,
            sourceType,
            videoUrl,
            videoBase64,
        } = propsValue;

        let buffer: Buffer;
        let mimeType = 'video/mp4';

        if (sourceType === 'url') {
            const res = await integrationFetch(videoUrl!, {method: 'GET'});
            if (!res.ok) throw new Error(`Failed to fetch video from URL: ${res.statusText}`);
            buffer = Buffer.from(await res.arrayBuffer());
            mimeType = res.headers.get('content-type') || mimeType;
        } else {
            buffer = Buffer.from(videoBase64 ?? '', 'base64');
        }

        const metadata = {
            snippet: {
                title,
                description,
            },
            status: {
                privacyStatus: privacy,
            },
        };

        // 1️⃣ Step 1: initiate resumable upload session
        const sessionRes = await integrationFetch(
            'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json; charset=UTF-8',
                    'X-Upload-Content-Type': mimeType,
                },
                body: JSON.stringify(metadata),
            }
        );

        const uploadUrl = sessionRes.headers.get('location');
        if (!uploadUrl) throw new Error('Failed to initiate YouTube upload session');

        // 2️⃣ Step 2: upload video file
        const uploadRes = await integrationFetch(uploadUrl, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                'Content-Type': mimeType,
                'Content-Length': buffer.length.toString(),
            },
            body: buffer,
        });

        const json = await uploadRes.json();

        return {
            videoId: json.id,
            videoUrl: `https://youtube.com/watch?v=${json.id}`,
        };
    },
};

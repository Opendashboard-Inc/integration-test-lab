import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {instagramAccountId} from '../common';

interface Input {
    instagramAccountId: string;
    caption?: string;
    mediaType: 'image' | 'video' | 'carousel';
    imageUrl?: string;
    videoUrl?: string;
    thumbnailUrl?: string;
    carouselUrls?: string[];
}

export const createInstagramPost: Action<Input, any> = {
    identifier: 'createInstagramPost',
    displayName: 'Create Instagram Post',
    description: 'Publish an image, video, or carousel post to your Instagram Business account.',
    props: {
        instagramAccountId,
        mediaType: Property.StaticDropdown({
            displayName: 'Media Type',
            required: true,
            defaultValue: 'image',
            options: [
                {label: 'Image', value: 'image'},
                {label: 'Video (or Reel)', value: 'video'},
                {label: 'Carousel', value: 'carousel'},
            ],
        }),
        imageUrl: Property.ShortText({
            displayName: 'Image URL',
            required: true,
            visibleIf: {key: 'mediaType', equals: 'image'},
            description: 'Publicly accessible image URL.',
        }),
        videoUrl: Property.ShortText({
            displayName: 'Video URL',
            required: true,
            visibleIf: {key: 'mediaType', equals: 'video'},
            description: 'Publicly accessible video URL (e.g. MP4).',
        }),
        thumbnailUrl: Property.ShortText({
            displayName: 'Thumbnail URL',
            required: false,
            visibleIf: {key: 'mediaType', equals: 'video'},
            description: 'Optional thumbnail for the video.',
        }),
        carouselUrls: Property.Array({
            displayName: 'Carousel URLs',
            required: true,
            visibleIf: {key: 'mediaType', equals: 'carousel'},
            description: 'Up to 10 publicly accessible image or video URLs.',
        }),
        caption: Property.LongText({
            displayName: 'Caption',
            required: false,
        }),
    },

    run: async ({auth, propsValue}) => {
        const {
            instagramAccountId,
            caption,
            mediaType,
            imageUrl,
            videoUrl,
            thumbnailUrl,
            carouselUrls,
        } = propsValue;

        const access_token = auth.access_token;

        // Utility to create media container
        const createMedia = async (params: any) => {
            const res = await integrationFetch(
                `https://graph.facebook.com/v17.0/${instagramAccountId}/media`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...params,
                        access_token,
                    }),
                }
            );
            return await res.json();
        };

        // 1️⃣ Image post
        if (mediaType === 'image') {
            const creationId = await createMedia({
                image_url: imageUrl,
                caption,
            });

            const publishRes = await integrationFetch(
                `https://graph.facebook.com/v17.0/${instagramAccountId}/media_publish`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        creation_id: creationId,
                        access_token,
                    }),
                }
            );

            return await publishRes.json();
        }

        // 2️⃣ Video post
        if (mediaType === 'video') {
            const creationId = await createMedia({
                media_type: 'VIDEO',
                video_url: videoUrl,
                caption,
                ...(thumbnailUrl ? {thumbnail_url: thumbnailUrl} : {}),
            });

            const publishRes = await integrationFetch(
                `https://graph.facebook.com/v17.0/${instagramAccountId}/media_publish`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        creation_id: creationId,
                        access_token,
                    }),
                }
            );

            return await publishRes.json();
        }

        // 3️⃣ Carousel post
        if (mediaType === 'carousel') {
            const mediaIds: string[] = [];

            const urls = (carouselUrls || []).slice(0, 10);
            for (const url of urls) {
                const type = url.match(/\.(mp4|mov)$/i) ? 'VIDEO' : 'IMAGE';
                const is_video = type === 'VIDEO';

                const creationId = await createMedia({
                    [is_video ? 'video_url' : 'image_url']: url,
                    is_carousel_item: true,
                });

                mediaIds.push(creationId);
            }

            const carouselContainer = await createMedia({
                children: mediaIds,
                caption,
            });

            const publishRes = await integrationFetch(
                `https://graph.facebook.com/v17.0/${instagramAccountId}/media_publish`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        creation_id: carouselContainer,
                        access_token,
                    }),
                }
            );

            return await publishRes.json();
        }

        throw new Error('Unsupported media type');
    },
};

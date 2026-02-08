import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {getPageAccessToken, pageId} from '../common';

interface Input {
    pageId: string;
    message: string;
    link?: string;
    mediaType: 'none' | 'image' | 'video';
    images?: string[];
    video?: string; // can be base64 or URL
}

export const createPost: Action<Input, any> = {
    identifier: 'createPost',
    displayName: 'Create Post',
    description: 'Publish a new post to your Facebook Page with optional media',
    intent: "create",
    props: {
        pageId,
        message: Property.LongText({
            displayName: 'Post Message',
            required: true,
        }),
        link: Property.ShortText({
            displayName: 'Link (Optional)',
            required: false,
        }),
        mediaType: Property.StaticDropdown({
            displayName: 'Media Type',
            required: true,
            defaultValue: 'none',
            options: [
                {label: 'None', value: 'none'},
                {label: 'Image(s)', value: 'image'},
                {label: 'Video', value: 'video'},
            ],
        }),
        images: Property.Array({
            displayName: 'Image URLs or Base64',
            description: 'Up to 10 public image URLs or base64 strings',
            itemsType: "FILE",
            acceptedTypes: ['image/*'],
            required: false,
            visibleIf: {key: 'mediaType', equals: 'image'},
        }),
        video: Property.File({
            displayName: 'Video URL or Base64',
            description: 'Provide a public video URL or base64 string.',
            acceptedTypes: ['video/*'],
            required: true,
            visibleIf: {key: 'mediaType', equals: 'video'},
        }),
    },

    run: async ({auth, propsValue, store}) => {
        let {pageId, message, link, mediaType, images, video} = propsValue;
        const access_token = await getPageAccessToken(auth.access_token, pageId, store);

        // 📸 Image post
        if (mediaType === 'image' && Array.isArray(images) && images.length > 0) {
            if (images.length > 10) images = images.slice(0, 10);

            const mediaFbids: string[] = [];

            for (const urlOrBase64 of images) {
                const body = new URLSearchParams({published: 'false', access_token});

                if (urlOrBase64.startsWith('http')) {
                    body.append('url', urlOrBase64);
                } else {
                    body.append('source', urlOrBase64); // assume base64
                }

                const res = await integrationFetch(`https://graph.facebook.com/v17.0/${pageId}/photos`, {
                    method: 'POST',
                    body,
                });

                const json = await res.json();
                if (!json.id) throw new Error(`Image upload failed: ${JSON.stringify(json)}`);
                mediaFbids.push(json.id);
            }

            const postBody = new URLSearchParams({message, access_token});
            if (link) postBody.append('link', link);
            mediaFbids.forEach((id, i) =>
                postBody.append(`attached_media[${i}]`, JSON.stringify({media_fbid: id}))
            );

            const postRes = await integrationFetch(`https://graph.facebook.com/v17.0/${pageId}/feed`, {
                method: 'POST',
                body: postBody,
            });

            return await postRes.json();
        }

        // 🎥 Video post
        if (mediaType === 'video') {
            if (!video) throw new Error('Video is required for mediaType = video');

            const videoBody = new URLSearchParams({access_token, description: message});

            if (video.startsWith('http')) {
                videoBody.append('file_url', video);
            } else {
                videoBody.append('source', video); // assume base64
            }

            const res = await integrationFetch(`https://graph.facebook.com/v17.0/${pageId}/videos`, {
                method: 'POST',
                body: videoBody,
            });

            return await res.json();
        }

        // ✏️ Text-only post
        const feedBody = new URLSearchParams({message, access_token});
        if (link) feedBody.append('link', link);

        const res = await integrationFetch(`https://graph.facebook.com/v17.0/${pageId}/feed`, {
            method: 'POST',
            body: feedBody,
        });

        return await res.json();
    },
};

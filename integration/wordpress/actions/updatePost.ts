import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    postId: number;
    title?: string;
    content?: string;
}

export const updatePost: Action<Input, any> = {
    identifier: 'updatePost',
    displayName: 'Update Post',
    description: 'Update an existing post',
    intent: 'update',
    props: {
        postId: Property.Number({ displayName: 'Post ID', required: true }),
        title: Property.ShortText({ displayName: 'Title', required: false }),
        content: Property.LongText({ displayName: 'Content', required: false }),
    },
    run: async ({ auth, propsValue }) => {
        const { postId, ...updates } = propsValue;

        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/posts/${postId}`, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
        });

        return await res.json();
    },
};

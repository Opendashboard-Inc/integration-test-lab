import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    postId: number;
}

export const getPost: Action<Input, any> = {
    identifier: 'getPost',
    displayName: 'Get Post',
    description: 'Retrieve a single post by ID',
    intent: 'read',
    props: {
        postId: Property.Number({
            displayName: 'Post ID',
            required: true,
        }),
    },
    run: async ({auth, propsValue}) => {
        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/posts/${propsValue.postId}`, {
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`
            },
            errorMessages: {
                default: 'Failed to fetch post',
            }
        });

        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },
};

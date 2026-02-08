import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    postId: number;
    force?: boolean;
}

export const deletePost: Action<Input, any> = {
    identifier: 'deletePost',
    displayName: 'Delete Post',
    description: 'Delete a WordPress post by ID',
    intent: 'delete',
    props: {
        postId: Property.Number({displayName: 'Post ID', required: true}),
        force: Property.Switch({displayName: 'Force Delete', required: false, defaultValue: true}),
    },
    run: async ({auth, propsValue}) => {
        const res = await integrationFetch(
            `${auth.baseUrl}/wp-json/wp/v2/posts/${propsValue.postId}?force=${propsValue.force ?? true}`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`
                },
                errorMessages: {
                    default: 'Failed to delete post',
                }
            },
        );

        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },
};

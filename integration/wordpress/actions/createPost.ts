import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

interface Input {
    title: string;
    content: string;
    author: string;
    status?: string;
}

export const createPost: Action<Input, any> = {
    identifier: 'createPost',
    displayName: 'Create Post',
    description: 'Create a new WordPress post',
    intent: 'create',
    props: {
        title: Property.ShortText({displayName: 'Title', required: true}),
        content: Property.LongText({displayName: 'Content', required: true}),
        author: Property.ShortText({displayName: 'Author User ID', required: true}),
        status: Property.StaticDropdown({
            displayName: 'Status',
            required: false,
            defaultValue: 'draft',
            options: [
                {label: 'Draft', value: 'draft'},
                {label: 'Published', value: 'publish'},
            ],
        }),
    },
    run: async ({auth, propsValue}) => {
        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/posts`, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: propsValue.title,
                content: propsValue.content,
                status: propsValue.status || 'draft',
                author: propsValue.author
            }),
            // errorMessages: {
            //     default: 'Failed to create post',
            // }
        });

        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },
};

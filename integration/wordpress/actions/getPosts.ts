import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';

export const getPosts: Action<{
    search?: string;
    author?: string;
    categories?: string;
    status?: string;
    per_page?: number;
    page?: number;
}, any[]> = {
    identifier: 'getPosts',
    displayName: 'Get Posts',
    description: 'Retrieve a list of posts from WordPress',
    intent: 'read',
    props: {
        search: Property.ShortText({
            displayName: 'Search',
            description: 'Search term to filter posts',
            required: false,
        }),
        author: Property.ShortText({
            displayName: 'Author ID',
            description: 'Filter by author ID',
            required: false,
        }),
        categories: Property.ShortText({
            displayName: 'Category ID(s)',
            description: 'Comma-separated category IDs',
            required: false,
        }),
        status: Property.StaticDropdown({
            displayName: 'Status',
            required: false,
            options: [
                {label: 'Published', value: 'publish'},
                {label: 'Draft', value: 'draft'},
                {label: 'Pending', value: 'pending'},
                {label: 'Private', value: 'private'},
                {label: 'Future', value: 'future'},
            ],
        }),
        per_page: Property.Number({
            displayName: 'Posts Per Page',
            description: 'How many posts to fetch per page (max 100)',
            required: false,
            defaultValue: 10,
        }),
        page: Property.Number({
            displayName: 'Page Number',
            description: 'Which page of results to fetch',
            required: false,
            defaultValue: 1,
        }),
    },
    run: async ({propsValue, auth}) => {
        const query = new URLSearchParams();

        if (propsValue.search) query.append('search', propsValue.search);
        if (propsValue.author) query.append('author', propsValue.author);
        if (propsValue.categories) query.append('categories', propsValue.categories);
        if (propsValue.status) query.append('status', propsValue.status);
        if (propsValue.per_page) query.append('per_page', propsValue.per_page.toString());
        if (propsValue.page) query.append('page', propsValue.page.toString());

        const res = await integrationFetch(`${auth.baseUrl}/wp-json/wp/v2/posts?${query.toString()}`, {
            headers: {
                Authorization: `Basic ${btoa(`${auth.username}:${auth.applicationPassword}`)}`
            }
        });

        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },
};

import {integrationFetch, IntegrationStoreAPI, Property, Trigger} from '@opendashboard-inc/integration-core';

interface Input {
    status?: string;
    categories?: string;
    max?: number;
}

export const onPostCreated: Trigger<Input, any[]> = {
    identifier: 'onPostCreated',
    displayName: 'On Post Created',
    description: 'Triggers when a new post is published.',
    type: 'POLLING',
    props: {
        status: Property.ShortText({
            displayName: 'Post Status',
            description: 'Filter by post status (e.g., publish, draft)',
            required: false,
        }),
        categories: Property.ShortText({
            displayName: 'Category IDs',
            description: 'Comma-separated category IDs (e.g., 1,2)',
            required: false,
        }),
        max: Property.Number({
            displayName: 'Max Posts to Fetch',
            description: 'Limit the number of posts returned (default: 100)',
            required: false,
            defaultValue: 100,
        }),
    },

    run: async ({auth, store, propsValue}) => {
        return await fetchNewPosts({auth, store, propsValue}, true);
    },

    test: async ({auth, store, propsValue}) => {
        return await fetchNewPosts({auth, store, propsValue}, false);
    },
};

export async function fetchNewPosts(
    {
        auth,
        store,
        propsValue,
    }: {
        auth: any;
        store: IntegrationStoreAPI;
        propsValue: Record<string, any>;
    },
    saveLastSeen = true
): Promise<any[]> {
    const baseUrl = auth.baseUrl;
    const username = auth.username;
    const password = auth.password;

    const lastSeenDate: string | null = saveLastSeen ? await store.get('instance', 'lastSeenCreateDate') : null;

    const max = propsValue.max || 100;
    const status = propsValue.status || 'publish';
    const categories = propsValue.categories;

    const collected: any[] = [];
    let page = 1;
    let totalPages = Infinity;

    while (collected.length < max && page <= totalPages) {
        const params = new URLSearchParams({
            order: 'desc',
            orderby: 'date',
            per_page: '100',
            page: page.toString(),
            status,
        });

        if (categories) {
            params.append('categories', categories);
        }

        const url = `${baseUrl}/wp-json/wp/v2/posts?${params.toString()}`;
        const res = await integrationFetch(url, {
            headers: {
                Authorization: `Basic ${btoa(`${username}:${password}`)}`,
            },
            errorMessages: {
                default: 'Failed to fetch new posts',
            }
        });

        const posts = await res.json();
        if (!Array.isArray(posts) || posts.length === 0) break;

        totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10);

        for (const post of posts) {
            if (lastSeenDate && new Date(post.date) <= new Date(lastSeenDate)) {
                break;
            }
            collected.push(post);
            if (collected.length >= max) break;
        }

        const last = posts[posts.length - 1];
        if (!last || (lastSeenDate && new Date(last.date) <= new Date(lastSeenDate))) {
            break;
        }

        page++;
    }

    if (saveLastSeen && collected.length > 0) {
        const latestDate = collected.reduce((latest, post) => {
            return new Date(post.date) > new Date(latest) ? post.date : latest;
        }, lastSeenDate || collected[0].date);

        await store.set('instance', 'lastSeenCreateDate', latestDate);
    }

    return collected;
}

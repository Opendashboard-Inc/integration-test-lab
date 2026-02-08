import {integrationFetch, Property, Trigger} from '@opendashboard-inc/integration-core';

interface Input {
    status?: string;
    categories?: string;
    max?: number;
}

export const onPostUpdated: Trigger<Input, any[]> = {
    identifier: 'onPostUpdated',
    displayName: 'On Post Updated',
    description: 'Triggers when an existing post is updated.',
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

    run: async (ctx) => {
        return await fetchUpdatedPosts(ctx, true);
    },

    test: async (ctx) => {
        return await fetchUpdatedPosts(ctx, false);
    },
};

async function fetchUpdatedPosts(
    {auth, store, propsValue}: any,
    saveLastSeen = true
): Promise<any[]> {
    const baseUrl = auth.baseUrl;
    const username = auth.username;
    const password = auth.password;

    const lastSeenDate = saveLastSeen ? await store.get('instance', 'lastSeenUpdateDate') : null;

    const max = propsValue.max || 100;
    const status = propsValue.status || 'publish';
    const categories = propsValue.categories;

    const collected: any[] = [];
    let page = 1;
    let totalPages = Infinity;

    while (collected.length < max && page <= totalPages) {
        const params = new URLSearchParams({
            order: 'desc',
            orderby: 'modified',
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
                default: 'Failed to fetch updated posts',
            }
        });

        if (!res.ok) {
            const error = await res.text();
            throw new Error(`[WordPress Trigger] ${error}`);
        }

        const posts = await res.json();
        if (!Array.isArray(posts) || posts.length === 0) break;

        totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10);

        for (const post of posts) {
            if (lastSeenDate && new Date(post.modified) <= new Date(lastSeenDate)) {
                break;
            }
            collected.push(post);
            if (collected.length >= max) break;
        }

        const last = posts[posts.length - 1];
        if (!last || (lastSeenDate && new Date(last.modified) <= new Date(lastSeenDate))) {
            break;
        }

        page++;
    }

    if (saveLastSeen && collected.length > 0) {
        const latestModified = collected.reduce((latest, post) => {
            return new Date(post.modified) > new Date(latest) ? post.modified : latest;
        }, lastSeenDate || collected[0].modified);

        await store.set('instance', 'lastSeenUpdateDate', latestModified);
    }

    return collected;
}


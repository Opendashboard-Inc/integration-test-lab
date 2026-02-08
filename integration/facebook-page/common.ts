import {Property, integrationFetch, IntegrationStoreAPI} from '@opendashboard-inc/integration-core';

export const pageId = Property.Dropdown({
    displayName: 'Facebook Page',
    description: 'Select the Facebook Page you want to interact with',
    required: true,
    options: async ({ auth }) => {
        const res = await integrationFetch(
            `https://graph.facebook.com/v17.0/me/accounts?access_token=${auth.access_token}`
        );
        const data = await res.json();

        return (data.data || []).map((page: any) => ({
            label: page.name,
            value: page.id,
        }));
    },
});

export async function getPageAccessToken(userAccessToken: string, pageId: string, store: IntegrationStoreAPI): Promise<string> {
    const cacheKey = `page-token-${pageId}`;

    // ✅ Check for cached token first
    const cached = await store.get<string>('workspace', cacheKey);
    if (cached) return cached;

    // 🔁 Fetch from API
    const res = await integrationFetch(
        `https://graph.facebook.com/v17.0/me/accounts?access_token=${userAccessToken}`
    );
    const json = await res.json();

    const match = json.data?.find((p: any) => p.id === pageId);
    if (!match?.access_token) {
        throw new Error(`Page ${pageId} not found in user's accessible accounts.`);
    }

    // 🧠 Store in cache for future use
    await store.set('workspace', cacheKey, match.access_token);

    return match.access_token;
}


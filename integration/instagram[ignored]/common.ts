import {integrationFetch, Property} from '@opendashboard-inc/integration-core';

export const instagramAccountId = Property.Dropdown({
    displayName: 'Instagram Account',
    description: 'Select the Instagram Business Account linked to your Facebook Page.',
    required: true,
    refreshers: [], // No dependency
    options: async ({auth}) => {
        const res = await integrationFetch('https://graph.facebook.com/v17.0/me/accounts?fields=name,instagram_business_account', {
            headers: {Authorization: `Bearer ${auth.access_token}`},
        });
        const data = await res.json();
        const pages = data.data || [];
        const accounts = pages
            .filter((page: any) => page.instagram_business_account)
            .map((page: any) => ({
                label: page.name,
                value: page.instagram_business_account.id,
            }));

        if (accounts.length === 0) {
            throw new Error('No linked Instagram Business Accounts found.');
        }

        return accounts;
    },
});

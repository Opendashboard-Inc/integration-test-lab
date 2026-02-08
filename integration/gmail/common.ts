import { Property, integrationFetch } from '@opendashboard-inc/integration-core';

export const labelIds = Property.Dropdown({
    displayName: 'Label IDs (Optional)',
    description: 'Add Gmail labels to the email. Useful for organizing or filtering.',
    required: false,
    multiple: true,
    options: async ({ auth, propsValue }) => {
        const res = await integrationFetch('https://gmail.googleapis.com/gmail/v1/users/me/labels', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });

        const data = await res.json();
        return (data.labels || []).map((label: any) => ({
            label: label.name,
            value: label.id,
        }));
    },
});

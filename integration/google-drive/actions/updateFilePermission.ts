import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

export const updateFilePermission: Action<{
    fileId: string;
    role: 'reader' | 'commenter' | 'writer';
    type: 'anyone' | 'user';
    emailAddress?: string;
}, any> = {
    identifier: 'updateFilePermission',
    displayName: 'Update File Permission',
    description: 'Update sharing permissions of a Google Drive file',
    intent: 'update',
    props: {
        fileId: Property.ShortText({
            displayName: 'File ID',
            required: true,
        }),
        role: Property.StaticDropdown({
            displayName: 'Permission Role',
            required: true,
            defaultValue: 'reader',
            options: [
                { label: 'Viewer (read-only)', value: 'reader' },
                { label: 'Commenter', value: 'commenter' },
                { label: 'Editor', value: 'writer' },
            ],
        }),
        type: Property.StaticDropdown({
            displayName: 'Share With',
            required: true,
            defaultValue: 'anyone',
            options: [
                { label: 'Anyone with the link', value: 'anyone' },
                { label: 'Specific user by email', value: 'user' },
            ],
        }),
        emailAddress: Property.ShortText({
            displayName: 'User Email',
            required: true,
            visibleIf: {
                key: 'type',
                equals: 'user',
            },
        }),
    },
    run: async ({ auth, propsValue }) => {
        const { fileId, role, type, emailAddress } = propsValue;

        const body: Record<string, any> = {
            role,
            type,
        };

        if (type === 'user') {
            if (!emailAddress) {
                throw new Error('Email address is required when sharing with a user.');
            }
            body.emailAddress = emailAddress;
        }

        const res = await integrationFetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            }
        );

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to update permission: ${errText}`);
        }

        return await res.json();
    },
};

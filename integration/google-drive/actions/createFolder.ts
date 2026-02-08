import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {parentFolderId} from "../common";
 interface Input {
    parentFolderId?: string;
    name: string;
 }
export const createFolder: Action<Input, any> = {
    identifier: 'createFolder',
    displayName: 'Create Folder',
    description: 'Create a new folder in Google Drive',
    intent: 'create',
    props: {
        parentFolderId,
        name: Property.ShortText({
            displayName: 'Folder Name',
            required: true,
        }),
    },
    run: async ({auth, propsValue}) => {
        const res = await integrationFetch(
            'https://www.googleapis.com/drive/v3/files',
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: propsValue.name,
                    mimeType: 'application/vnd.google-apps.folder',
                    parents: propsValue.parentFolderId ? [propsValue.parentFolderId] : undefined,
                }),
            }
        );
        return await res.json();
    },
};

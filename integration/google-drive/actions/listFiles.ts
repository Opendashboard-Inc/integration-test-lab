import {Action, integrationFetch} from '@opendashboard-inc/integration-core';
import {parentFolderId} from "../common";

export const listFiles: Action<{ parentFolderId?: string }, any> = {
    identifier: 'listFiles',
    displayName: 'List Files',
    description: 'List files in your Google Drive',
    props: {parentFolderId},
    intent: 'read',
    run: async ({auth, propsValue}) => {
        let query = '';
        if (propsValue.parentFolderId) {
            query = `'${propsValue.parentFolderId}' in parents`;
        }
        const res = await integrationFetch(
            `https://www.googleapis.com/drive/v3/files?fields=files(id,name,mimeType,modifiedTime)&${query ? `q=${encodeURIComponent(query)}` : ''}`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        return await res.json();
    },
};

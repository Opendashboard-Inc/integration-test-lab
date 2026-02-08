import {integrationFetch, Property, Trigger} from '@opendashboard-inc/integration-core';

import {parentFolderId} from "../common";

interface Input {
    maxResults: number
    parentFolderId?: string;
}

export const onFileUpdated: Trigger<Input, any> = {
    identifier: 'onFileUpdated',
    displayName: 'On File Updated',
    description: 'Triggers when a file is updated in Google Drive.',
    type: 'POLLING',
    props: {
        maxResults: Property.Number({
            displayName: 'Max Files to Fetch',
            required: false,
            defaultValue: 100,
            description: 'Number of recent files to check for changes (default 100)',
        }),
        // Reusing the extracted parentFolderId property so it can be reused across triggers/actions.
        parentFolderId,
    },
    onEnabled: async ({auth, propsValue, store}) => {
        const existing = await store.get<string>('workflow', 'lastModifiedTime');
        if (existing) return; // already set, keep it

        // Build initial URL
        let url = `https://www.googleapis.com/drive/v3/files?pageSize=1&orderBy=modifiedTime desc`;
        if (propsValue.parentFolderId) {
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            // Append folder condition into query param 'q'
            const urlObj = new URL(url);
            const existingQ = urlObj.searchParams.get('q');
            urlObj.searchParams.set('q', existingQ ? `(${existingQ}) and ${folderCondition}` : folderCondition);
            url = urlObj.toString();
        }

        const res = await integrationFetch(url, {
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });
        const data = await res.json();
        const file = data.files?.[0];
        if (file?.modifiedTime) {
            await store.set('workflow', 'lastModifiedTime', file.modifiedTime);
        }
    },
    run: async ({auth, store, propsValue}) => {
        const maxResults = propsValue.maxResults || 100;
        const lastSeen = await store.get<string>('workflow', 'lastModifiedTime');
        const queryParams = new URLSearchParams({
            pageSize: maxResults.toString(),
            orderBy: 'modifiedTime desc',
        });

        if (lastSeen) {
            queryParams.set('q', `modifiedTime > '${lastSeen}'`);
        }

        if (propsValue.parentFolderId) {
            const existingQuery = queryParams.get('q') || '';
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            queryParams.set(
                'q',
                existingQuery ? `(${existingQuery}) and ${folderCondition}` : folderCondition
            );
        }

        const res = await integrationFetch(`https://www.googleapis.com/drive/v3/files?${queryParams.toString()}`, {
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });
        const data = await res.json();
        const files = data.files || [];

        if (files.length > 0) {
            await store.set('workflow', 'lastModifiedTime', files[0].modifiedTime);
        }

        return files;
    },
    test: async ({auth, propsValue}) => {
        const maxResults = propsValue.maxResults || 100;
        const queryParams = new URLSearchParams({
            pageSize: maxResults.toString(),
            orderBy: 'modifiedTime desc',
        });
        if (propsValue.parentFolderId) {
            const existingQuery = queryParams.get('q') || '';
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            queryParams.set(
                'q',
                existingQuery ? `(${existingQuery}) and ${folderCondition}` : folderCondition
            );
        }
        const res = await integrationFetch(`https://www.googleapis.com/drive/v3/files?${queryParams.toString()}`, {
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });
        const data = await res.json();
        return data.files || [];
    },
};

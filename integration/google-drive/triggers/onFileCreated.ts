import {integrationFetch, Property, Trigger} from '@opendashboard-inc/integration-core';
import {parentFolderId} from "../common";

interface Input {
    maxResults: number
    parentFolderId?: string;
}

export const onFileCreated: Trigger<Input, any> = {
    identifier: 'onFileCreated',
    displayName: 'On File Created',
    description: 'Triggers when a new file is created in Google Drive.',
    type: 'POLLING',
    props: {
        maxResults: Property.Number({
            displayName: 'Max Files to Fetch',
            required: false,
            defaultValue: 100,
            description: 'Number of recent files to check for changes (default 100)',
        }),
        parentFolderId,
    },
    onEnabled: async ({auth, propsValue, store}) => {
        const existing = await store.get<string>('workflow', 'lastCreatedTime');
        if (existing) return;
        // Build URL and add folder condition if parentFolderId is provided
        let url = `https://www.googleapis.com/drive/v3/files?pageSize=1&orderBy=createdTime desc`;
        if (propsValue.parentFolderId) {
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            const urlObj = new URL(url);
            const existingQ = urlObj.searchParams.get('q');
            if (existingQ) {
                urlObj.searchParams.set('q', `(${existingQ}) and ${folderCondition}`);
            } else {
                urlObj.searchParams.set('q', folderCondition);
            }
            url = urlObj.toString();
        }

        const res = await integrationFetch(url, {
            headers: {Authorization: `Bearer ${auth.access_token}`},
        });
        const data = await res.json();
        const file = data.files?.[0];
        if (file?.createdTime) {
            await store.set('workflow', 'lastCreatedTime', file.createdTime);
        }
    },
    run: async ({auth, store, propsValue}) => {
        const maxResults = propsValue.maxResults || 100;
        const lastSeen = await store.get<string>('workflow', 'lastCreatedTime');

        const queryParams = new URLSearchParams({
            pageSize: maxResults.toString(),
            orderBy: 'createdTime desc',
        });

        if (lastSeen) {
            queryParams.set('q', `createdTime > '${lastSeen}'`);
        }
        if (propsValue.parentFolderId) {
            const existingQuery = queryParams.get('q') || '';
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            queryParams.set('q', existingQuery ? `(${existingQuery}) and ${folderCondition}` : folderCondition);
        }

        const res = await integrationFetch(`https://www.googleapis.com/drive/v3/files?${queryParams.toString()}`, {
            headers: {Authorization: `Bearer ${auth.access_token}`},
        });
        const data = await res.json();
        const files = data.files || [];

        if (files.length > 0) {
            await store.set('workflow', 'lastCreatedTime', files[0].createdTime);
        }
        return files;
    },
    test: async ({auth, propsValue}) => {
        const maxResults = propsValue.maxResults || 100;
        const queryParams = new URLSearchParams({
            pageSize: maxResults.toString(),
            orderBy: 'createdTime desc',
        });
        if (propsValue.parentFolderId) {
            const existingQuery = queryParams.get('q') || '';
            const folderCondition = `'${propsValue.parentFolderId}' in parents`;
            queryParams.set('q', existingQuery ? `(${existingQuery}) and ${folderCondition}` : folderCondition);
        }
        const res = await integrationFetch(`https://www.googleapis.com/drive/v3/files?${queryParams.toString()}`, {
            headers: {Authorization: `Bearer ${auth.access_token}`},
        });
        const data = await res.json();
        return data.files || [];
    },
};

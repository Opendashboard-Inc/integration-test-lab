import { Action, integrationFetch, Property } from "@opendashboard-inc/integration-core";
import {extractFileId} from "../common";

export const getFileMetadata: Action<{ file: string }, any> = {
    identifier: 'getFileMetadata',
    displayName: 'Get File Metadata',
    description: 'Retrieve metadata of a file using its ID or a shareable Google Drive link',
    intent: 'read',
    props: {
        file: Property.ShortText({
            displayName: 'File ID or Link',
            description: 'Enter the file ID directly or paste a shareable Google Drive file link.',
            required: true,
        }),
    },
    run: async ({ auth, propsValue }) => {
        const fileId = extractFileId(propsValue.file);
        if (!fileId) {
            throw new Error('Invalid file ID or unsupported Google Drive link format.');
        }

        const res = await integrationFetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?fields=*`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );
        return await res.json();
    },
};

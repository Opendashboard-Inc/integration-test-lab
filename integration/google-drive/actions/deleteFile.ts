import { Action, integrationFetch, Property } from "@opendashboard-inc/integration-core";
import {extractFileId} from "../common";

interface Input {
    file: string;
}

export const deleteFile: Action<Input, any> = {
    identifier: 'deleteFile',
    displayName: 'Delete File',
    description: 'Delete a file in Google Drive using its ID or a shareable link',
    intent: 'delete',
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
            `https://www.googleapis.com/drive/v3/files/${fileId}`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        return { success: res.ok };
    },
};
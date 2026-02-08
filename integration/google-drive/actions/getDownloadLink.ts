import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {extractFileId} from "../common";

export const getDownloadLink: Action<
    { file: string; makePublic?: boolean },
    { downloadUrl: string }
> = {
    identifier: 'getDownloadLink',
    displayName: 'Get Download Link',
    description: 'Get a direct download link for a file in Google Drive (via file ID or shareable link)',
    intent: 'read',
    props: {
        file: Property.ShortText({
            displayName: 'File ID or Link',
            description: 'You can enter the file ID directly or paste a shareable Google Drive file link.',
            required: true,
        }),
        makePublic: Property.Switch({
            displayName: 'Make Public if Not Shared',
            description: 'Allows this action to create a download link by setting the file to read-only access for anyone with the link. This is required if the file is private. It does NOT make the file publicly listed or editable.',
            required: false,
            defaultValue: true,
        }),
    },
    run: async ({auth, propsValue}) => {
        const {file, makePublic} = propsValue;

        // Extract file ID from Google Drive link or use as-is
        const fileId = extractFileId(file);

        if (!fileId) {
            throw new Error('Invalid file ID or unsupported Google Drive link format.');
        }

        // Step 1: Fetch metadata including permissions
        const metaRes = await integrationFetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,mimeType,webContentLink,permissions`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );

        const metadata = await metaRes.json();

        // Step 2: Block native Google files
        const nativeMimeTypes = [
            'application/vnd.google-apps.document',
            'application/vnd.google-apps.spreadsheet',
            'application/vnd.google-apps.presentation',
            'application/vnd.google-apps.form',
        ];

        if (nativeMimeTypes.includes(metadata.mimeType)) {
            throw new Error('This file is a native Google Doc/Sheet/Slide and cannot be directly downloaded.');
        }

        // Step 3: Check if file is already public
        const isPublic = (metadata.permissions || []).some(
            (perm: any) => perm.type === 'anyone' && perm.role === 'reader'
        );

        // Step 4: If not public and allowed, update to public
        if (!isPublic && makePublic) {
            await integrationFetch(
                `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${auth.access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        role: 'reader',
                        type: 'anyone',
                    }),
                }
            );
        }

        // Step 5: If not public and not allowed to update, throw
        if (!isPublic && !makePublic) {
            throw new Error('File is not publicly accessible. Enable "Make Public" to allow this.');
        }

        // Step 6: Construct direct download link
        const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

        return {downloadUrl};
    },
};


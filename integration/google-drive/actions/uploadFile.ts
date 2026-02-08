import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {parentFolderId} from '../common';

interface Input {
    name?: string;
    sourceType: 'base64' | 'url';
    fileBase64?: string;
    fileUrl?: string;
    parentFolderId?: string;
    description?: string;
    starred?: boolean;
    useCustomMimeType?: boolean;
    customMimeType?: string;
    mimeType?: string;
}

export const uploadFile: Action<Input, any> = {
    identifier: 'uploadFile',
    displayName: 'Upload File',
    description: 'Upload a file to Google Drive using base64 or a URL',
    intent: 'update',
    props: {
        parentFolderId,
        name: Property.ShortText({
            displayName: 'File Name',
            description: 'If not provided, a name will be generated from the URL or timestamp.',
            required: false,
        }),
        sourceType: Property.StaticDropdown({
            displayName: 'File Source Type',
            required: true,
            defaultValue: 'url',
            options: [
                {label: 'Base64', value: 'base64'},
                {label: 'Remote URL', value: 'url'},
            ],
        }),
        fileBase64: Property.LongText({
            displayName: 'Base64 File Content',
            description: 'Paste the base64-encoded content (without prefix)',
            required: true,
            visibleIf: {
                key: 'sourceType',
                equals: 'base64',
            },
        }),
        fileUrl: Property.ShortText({
            displayName: 'Remote File URL',
            description: 'URL to fetch the file from',
            required: true,
            visibleIf: {
                key: 'sourceType',
                equals: 'url',
            },
        }),
        mimeType: Property.StaticDropdown({
            displayName: 'MIME Type',
            description: 'If not provided, we will try to guess it from the file source.',
            required: false,
            options: [
                {label: 'PDF', value: 'application/pdf'},
                {label: 'Text File', value: 'text/plain'},
                {label: 'ZIP Archive', value: 'application/zip'},
                {label: 'JPEG Image', value: 'image/jpeg'},
                {label: 'PNG Image', value: 'image/png'},
                {label: 'MP4 Video', value: 'video/mp4'},
                {label: 'CSV', value: 'text/csv'},
                {label: 'Microsoft Word', value: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'},
                {label: 'Microsoft Excel', value: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'},
                {label: 'JSON', value: 'application/json'},
            ],
        }),
        useCustomMimeType: Property.Switch({
            displayName: 'Use Custom MIME Type',
            description: 'Enable to manually enter an unlisted MIME type',
            required: false,
            defaultValue: false,
        }),
        customMimeType: Property.ShortText({
            displayName: 'Custom MIME Type',
            required: true,
            visibleIf: {
                key: 'useCustomMimeType',
                equals: true,
            },
        }),
        description: Property.LongText({
            displayName: 'Description',
            required: false,
        }),
        starred: Property.Switch({
            displayName: 'Starred',
            description: 'Mark the file as starred',
            required: false,
        }),
    },
    run: async ({auth, propsValue}) => {
        const {
            name,
            sourceType,
            fileBase64,
            fileUrl,
            parentFolderId,
            description,
            starred,
            useCustomMimeType,
            customMimeType,
            mimeType: selectedMimeType,
        } = propsValue;

        let buffer: Buffer;
        let inferredMimeType = 'application/octet-stream';
        let fileName = name;

        if (sourceType === 'base64') {
            buffer = Buffer.from(fileBase64 ?? '', 'base64');
            if (!fileName) {
                fileName = `file-${Date.now()}.bin`;
            }
        } else {
            const res = await integrationFetch(fileUrl!, {method: 'GET'});
            if (!res.ok) throw new Error(`Failed to fetch file from URL: ${res.statusText}`);
            buffer = Buffer.from(await res.arrayBuffer());
            inferredMimeType = res.headers.get('content-type') || inferredMimeType;

            if (!fileName) {
                try {
                    const parsed = new URL(fileUrl!);
                    const parts = parsed.pathname.split('/');
                    const nameFromUrl = parts[parts.length - 1];
                    fileName = nameFromUrl || `file-${Date.now()}`;
                } catch {
                    fileName = `file-${Date.now()}`;
                }
            }
        }

        const finalMimeType = useCustomMimeType && customMimeType ?
                              customMimeType : selectedMimeType || inferredMimeType;

        const metadata: Record<string, any> = {
            name: fileName,
            parents: parentFolderId ? [parentFolderId] : undefined,
        };

        if (description) metadata.description = description;
        if (starred !== undefined) metadata.starred = starred;

        const boundary = 'END_OF_PART_' + Date.now();
        const delimiter = `--${boundary}`;
        const closing = `--${boundary}--`;

        const multipartBody = Buffer.concat([
            Buffer.from(
                `${delimiter}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
                'utf-8'
            ),
            Buffer.from(`${delimiter}\r\nContent-Type: ${finalMimeType}\r\n\r\n`, 'utf-8'),
            buffer,
            Buffer.from(`\r\n${closing}\r\n`, 'utf-8'),
        ]);

        const uploadRes = await integrationFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                'Content-Type': `multipart/related; boundary=${boundary}`,
                'Content-Length': multipartBody.length.toString(),
            },
            body: multipartBody,
        });

        return await uploadRes.json();
    },
};

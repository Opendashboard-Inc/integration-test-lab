import {integrationFetch, Property} from "@opendashboard-inc/integration-core";

export const parentFolderId = Property.Dropdown({
    displayName: 'Parent Folder',
    description: 'Limit file search to a specific folder. Leave blank for all folders.',
    required: false,
    // The options function is expected to receive context, including auth data.
    options: async (ctx) => {
        // console.log("Context:", {ctx});
        // console.log("Auth:", {auth: ctx.auth});
        // console.log("Access token:", {access_token: ctx.auth.access_token});
        const res = await integrationFetch('https://www.googleapis.com/drive/v3/files?q=mimeType="application/vnd.google-apps.folder"&fields=files(id,name)', {
            headers: {Authorization: `Bearer ${ctx.auth.access_token}`},
        });
        const data = await res.json();
        const folders = data.files || [];
        return folders.map((folder: any) => ({
            label: folder.name,
            value: folder.id,
        }));
    },
});


// Helper to extract file ID from raw ID or Google Drive link
export function extractFileId(input: string): string | null {
    // Match common shareable link formats
    const match = input.match(/\/file\/d\/([^/]+)|id=([^&]+)/);
    if (match) return match[1] || match[2];

    // If it looks like a file ID (alphanumeric, ~25+ chars), accept it
    if (/^[\w-]{20,}$/.test(input)) return input;

    return null;
}
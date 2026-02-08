import {Property, integrationFetch} from '@opendashboard-inc/integration-core';

// 📺 Dropdown for YouTube Channels owned by the user
export const channelId = Property.Dropdown({
    displayName: 'Channel',
    description: 'Select your YouTube channel.',
    required: true,
    refreshers: [],
    options: async (ctx) => {
        const res = await integrationFetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', {
            headers: {
                Authorization: `Bearer ${ctx.auth.access_token}`,
            },
        });

        const json = await res.json();
        const items = json.items || [];

        return items.map((item: any) => ({
            label: item.snippet.title,
            value: item.id,
        }));
    },
});

// 🔒 Static dropdown for privacy options
export const privacyStatus = Property.StaticDropdown({
    displayName: 'Privacy',
    description: 'Choose who can see the video.',
    required: true,
    defaultValue: 'public',
    options: [
        {label: 'Public', value: 'public'},
        {label: 'Unlisted', value: 'unlisted'},
        {label: 'Private', value: 'private'},
    ],
});

export function extractVideoId(input: string): string {
    try {
        const url = new URL(input);
        if (url.hostname.includes('youtube.com') || url.hostname === 'youtu.be') {
            if (url.hostname === 'youtu.be') {
                return url.pathname.slice(1);
            }
            return url.searchParams.get('v') || input;
        }
    } catch {
        // Not a valid URL — treat it as video ID
    }
    return input;
}
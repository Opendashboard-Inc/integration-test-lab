import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

interface Input {
    query: string;
    searchDepth?: 'basic' | 'advanced';
    includeAnswers?: boolean;
    includeImages?: boolean;
    includeRawContent?: boolean;
    maxResults?: number;
}

interface Output {
    answer?: string;
    results: Array<{
        title: string;
        url: string;
        content?: string;
        imageUrl?: string;
    }>;
}

export const tavilySearch: Action<Input, Output> = {
    identifier: 'tavilySearch',
    displayName: 'Search (Tavily)',
    description: 'Search the web in real time using Tavily’s API and return the latest results with optional AI-generated answers.',
    intent: 'read',
    props: {
        query: Property.ShortText({
            displayName: 'Search Query',
            required: true,
        }),
        searchDepth: Property.StaticDropdown({
            displayName: 'Search Depth',
            required: false,
            options: [
                { label: 'Basic', value: 'basic' },
                { label: 'Advanced (deeper research)', value: 'advanced' },
            ],
        }),
        includeAnswers: Property.Switch({
            displayName: 'Include AI Answer',
            defaultValue: true,
        }),
        includeImages: Property.Switch({
            displayName: 'Include Images',
            defaultValue: false,
        }),
        includeRawContent: Property.Switch({
            displayName: 'Include Raw Page Content',
            defaultValue: false,
        }),
        maxResults: Property.Number({
            displayName: 'Max Results',
            description: 'Maximum number of search results (1–10)',
            defaultValue: 5,
        }),
    },

    run: async ({ propsValue, auth }) => {
        const body = {
            query: propsValue.query,
            search_depth: propsValue.searchDepth,
            include_answers: propsValue.includeAnswers ?? true,
            include_images: propsValue.includeImages ?? false,
            include_raw_content: propsValue.includeRawContent ?? false,
            max_results: propsValue.maxResults ?? 5,
        };

        const res = await integrationFetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await res.json();

        return {
            answer: data.answer,
            results: data.results?.map((r: any) => ({
                title: r.title,
                url: r.url,
                content: r.content,
                imageUrl: r.image_url,
            })) || [],
        };
    },
};

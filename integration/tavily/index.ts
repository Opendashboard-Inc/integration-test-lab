import {ApiKeyAuth, createIntegration, integrationFetch} from '@opendashboard-inc/integration-core';
import {tavilySearch} from './actions/tavilySearch';

export const tavilyAuth: ApiKeyAuth = {
    type: 'apiKey',
    fields: {
        apiKey: {
            label: 'Tavily API Key',
            type: 'password',
            description: 'Get your API key from https://tavily.com/dashboard',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await integrationFetch('https://api.tavily.com/search', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${credentials.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: 'integration verification',
                    max_results: 1,
                }),
            });

            return res.ok;
        } catch {
            return false;
        }
    },
};

export default createIntegration({
    name: 'tavily',
    displayName: 'Tavily',
    icon: 'https://opendashboard.app/assets/integrations/tavily.png',
    description: 'Real-time web search and research using Tavily\'s AI-powered API.',
    auth: tavilyAuth,
    actions: {tavilySearch},
});

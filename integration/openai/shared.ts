// integration/openai/shared.ts

import {Property, ServiceAuth} from '@opendashboard-inc/integration-core';

export const OpenAIAuth: ServiceAuth = {
    type: 'apiKey',
    fields: {
        apiKey: {
            label: 'API Key',
            type: 'password',
            description: 'Your OpenAI secret key, starting with "sk-"',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch('https://api.openai.com/v1/models', {
                headers: {
                    Authorization: `Bearer ${credentials.apiKey}`,
                },
            });
            return res.ok;
        } catch {
            return false;
        }
    },
};

export const modelProp = Property.StaticDropdown({
    displayName: 'Model',
    required: true,
    defaultValue: 'gpt-4o',
    options: [
        { label: 'GPT-4o', value: 'gpt-4o' },
        { label: 'GPT-4.5 Turbo', value: 'gpt-4-turbo' },
        { label: 'GPT-4', value: 'gpt-4' },
        { label: 'GPT-4 Turbo (1106 Preview)', value: 'gpt-4-1106-preview' },
        { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
    ],
});


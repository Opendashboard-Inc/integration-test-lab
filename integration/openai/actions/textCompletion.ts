import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {modelProp} from '../shared';

interface Input {
    model: string;
    prompt: string;
    systemPrompt?: string;
    maxTokens?: number;
    temperature?: number;
    topP?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
}

interface Output {
    response: string;
}

export const textCompletion: Action<Input, Output> = {
    identifier: 'textCompletion',
    displayName: 'Text Completion',
    description: 'Generate a chat completion from OpenAI',
    intent: 'create',
    props: {
        model: modelProp,
        systemPrompt: Property.LongText({
            displayName: 'System Prompt',
            required: false,
        }),
        prompt: Property.LongText({
            displayName: 'Prompt',
            required: true,
        }),
        maxTokens: Property.Number({
            displayName: 'Max Tokens',
            required: false,
            defaultValue: 1024,
        }),
        temperature: Property.Number({
            displayName: 'Temperature',
            required: false,
            defaultValue: 1,
            description: 'Controls randomness. Lower is more deterministic.',
        }),
        topP: Property.Number({
            displayName: 'Top P',
            required: false,
            defaultValue: 1,
            description: 'Controls diversity via nucleus sampling.',
        }),
        frequencyPenalty: Property.Number({
            displayName: 'Frequency Penalty',
            required: false,
            defaultValue: 0,
        }),
        presencePenalty: Property.Number({
            displayName: 'Presence Penalty',
            required: false,
            defaultValue: 0,
        }),
    },
    run: async ({propsValue, auth}) => {
        const messages = propsValue.systemPrompt
                         ? [
                {role: 'system', content: propsValue.systemPrompt},
                {role: 'user', content: propsValue.prompt},
            ]
                         : [{role: 'user', content: propsValue.prompt}];

        const res = await integrationFetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${auth.apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: propsValue.model,
                messages,
                max_tokens: propsValue.maxTokens,
                temperature: propsValue.temperature,
                top_p: propsValue.topP,
                frequency_penalty: propsValue.frequencyPenalty,
                presence_penalty: propsValue.presencePenalty,
            }),
        });

        const data = await res.json();

        return {
            response: data.choices?.[0]?.message?.content || '',
        };
    },
};

// integration/openai/index.ts

import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {textCompletion} from './actions/textCompletion';
import {textToSpeech} from './actions/textToSpeech';
import {generateImage} from './actions/generateImage';
import {OpenAIAuth} from "./shared";

const OpenAIIntegration: IntegrationDefinition = {
    name: 'openai',
    displayName: 'OpenAI',
    icon: 'https://opendashboard.app/assets/integrations/openai.svg',
    description: 'Connect to OpenAI APIs for completions, image generation, and audio.',
    auth: OpenAIAuth,
    actions: {
        textCompletion,
        textToSpeech,
        generateImage,
    },
    triggers: {},
};

export default OpenAIIntegration;

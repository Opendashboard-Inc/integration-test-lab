import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {executeJavascript} from './actions/executeJavascript';

const CodeIntegration: IntegrationDefinition = {
    name: 'code',
    displayName: 'Code',
    icon: 'https://opendashboard.app/assets/integrations/javascript.svg',
    description: 'Execute code with key-value inputs.',
    actions: {
        executeJavascript,
    },
    triggers: {},
};

export default CodeIntegration;

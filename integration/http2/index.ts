import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {sendHttpRequest} from "./actions/sendHTTPRequest";
import {webhookReceived} from "./triggers/webhookReceived";


export const Http2Integration: IntegrationDefinition = {
    name: 'http2',
    displayName: 'HTTP',
    description: 'Send HTTP requests with support for JSON, form-encoded, and multipart bodies.',
    icon: 'https://opendashboard.app/assets/integrations/webhook.svg',
    author: 'Opendashboard',
    triggers:{
        webhookReceived
    },
    actions: {
        sendHttpRequest
    },
};

export default Http2Integration;

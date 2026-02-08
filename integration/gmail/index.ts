import {IntegrationDefinition, OAuth2Auth} from '@opendashboard-inc/integration-core';
import {sendEmail} from "./actions/sendEmail";
import {sendDraft} from "./actions/sendDraft";
import {onEmailReceived} from "./triggers/onEmailReceived";
import {markEmailAsRead} from "./actions/markEmailAsRead";

export const gmailAuth: OAuth2Auth = {
    type: 'oauth2',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: [
        // 'https://www.googleapis.com/auth/gmail.send',
        // 'https://www.googleapis.com/auth/gmail.compose',
        'email',
        'https://www.googleapis.com/auth/gmail.modify',
    ],
    extraAuthParams: {
        access_type: 'offline', // ensures refresh token is received
        prompt: 'consent',      // ensures re-consent to get refresh token
    },
};

const GmailIntegration: IntegrationDefinition = {
    name: 'gmail',
    displayName: 'Gmail',
    description: 'Send and receive emails using your Gmail account.',
    icon: 'https://opendashboard.app/assets/integrations/gmail.svg',
    auth: gmailAuth,
    actions: {
        sendEmail,
        sendDraft,
        markEmailAsRead
    },
    triggers: {
        onEmailReceived
    },
};

export default GmailIntegration;

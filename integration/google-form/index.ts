import {IntegrationDefinition, OAuth2Auth} from '@opendashboard-inc/integration-core';
import {onFormSubmission} from "./triggers/onFormSubmission";

export const googleFormAuth: OAuth2Auth = {
    type: 'oauth2',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: [
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/drive.metadata.readonly',
        'https://www.googleapis.com/auth/forms.body.readonly',
        'https://www.googleapis.com/auth/forms.responses.readonly'
    ],
    extraAuthParams: {
        access_type: 'offline', // ensures refresh token is received
        prompt: 'consent',      // ensures re-consent to get refresh token
    },
    identity: async (credentials) => {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
                Authorization: `Bearer ${credentials.access_token}`,
            },
        });
        if (!res.ok) {
            throw new Error('Failed to fetch user info');
        }
        const data = await res.json();
        return data.email; // Use email as the identity
    }
};

const GoogleFormIntegration: IntegrationDefinition = {
    name: 'google-form',
    displayName: 'Google Form',
    icon: 'https://opendashboard.app/assets/integrations/google-forms.svg',
    description: 'Collect and manage responses from your Google Forms.',
    auth: googleFormAuth,
    triggers: {
        onFormSubmission,
    },
    actions: {},
};

export default GoogleFormIntegration;

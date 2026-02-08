import {ServiceAuth} from '@opendashboard-inc/integration-core';

export const SendGridAuth: ServiceAuth = {
    type: 'apiKey',
    fields: {
        apiKey: {
            label: 'API Key',
            type: 'password',
            description: 'Your SendGrid API Key. You can create one in your SendGrid account settings.',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch('https://api.sendgrid.com/v3/user/account', {
                headers: {
                    Authorization: `Bearer ${credentials.apiKey}`,
                },
            });
            return res.ok;
        } catch {
            return false;
        }
    },
    identity: async (credentials) => {
        try {
            const res = await fetch('https://api.sendgrid.com/v3/user/email', {
                headers: {
                    Authorization: `Bearer ${credentials.apiKey}`,
                },
            });
            if (!res.ok) return '';
            const data = await res.json();
            return data.email || '';
        } catch {
            return '';
        }
    },
};


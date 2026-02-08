import {ServiceAuth} from '@opendashboard-inc/integration-core';

export const TwilioAuth: ServiceAuth = {
    type: 'custom',
    fields: {
        accountSid: {
            label: 'Account SID',
            type: 'string',
            description: 'Your Twilio Account SID (found in your Twilio Console dashboard).',
        },
        authToken: {
            label: 'Auth Token',
            type: 'password',
            description: 'Your Twilio Auth Token (found in your Twilio Console dashboard).',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${credentials.accountSid}.json`, {
                headers: {
                    Authorization: 'Basic ' + Buffer.from(`${credentials.accountSid}:${credentials.authToken}`).toString('base64'),
                },
            });
            if (!res.ok) return '';
            const data = await res.json();
            return data.friendly_name || '';
        } catch {
            return false;
        }
    },
    // identity: async (credentials) => {
    //     try {
    //         const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${credentials.accountSid}.json`, {
    //             headers: {
    //                 Authorization: 'Basic ' + Buffer.from(`${credentials.accountSid}:${credentials.authToken}`).toString('base64'),
    //             },
    //         });
    //         if (!res.ok) return '';
    //         const data = await res.json();
    //         return data.friendly_name || '';
    //     } catch {
    //         return '';
    //     }
    // },
};


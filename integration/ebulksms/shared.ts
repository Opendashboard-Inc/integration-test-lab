import {integrationFetch, ServiceAuth} from '@opendashboard-inc/integration-core';
import {v4 as uuidv4} from 'uuid';

export const EbulkSMSAuth: ServiceAuth = {
    type: 'apiKey',
    fields: {
        username: {
            label: 'Username',
            type: 'string',
            description: "Your EbulkSMS username. This is the email address you use to log in.",
        },
        apiKey: {
            label: 'API Key',
            type: 'password',
            description: 'Your EbulkSMS API key. You can find this in your EbulkSMS Developers settings.',
        },
    },
    verify: async (credentials) => {
        const username = credentials.username;
        const apiKey = credentials.apiKey;
        try {
            const res = await integrationFetch(`https://api.ebulksms.com/balance/${username}/${apiKey}`);
            // console.log('EbulkSMS Auth Response:', await res.clone().text());
            // return res.ok;
            if (!res.ok) return '';
            // const data = await res.json();
            return username;
        } catch {
            return false;
        }
    },
    // identity: async (credentials) => {
    //     try {
    //         const res = await fetch('https://api.sendchamp.com/api/v1/profile', {
    //             headers: { Authorization: `Bearer ${credentials.apiKey}` },
    //         });
    //         if (!res.ok) return '';
    //         const data = await res.json();
    //         return data.data?.email || '';
    //     } catch {
    //         return '';
    //     }
    // },
};

export const generateUUID = (): string => {
    return uuidv4();
};

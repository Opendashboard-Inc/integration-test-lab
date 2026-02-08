import {ServiceAuth} from '@opendashboard-inc/integration-core';

export const SendchampAuth: ServiceAuth = {
    type: 'apiKey',
    fields: {
        apiKey: {
            label: 'API Key',
            type: 'password',
            description: 'Your Sendchamp API Key. Find it in your Sendchamp dashboard.',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch('https://api.sendchamp.com/api/v1/wallet/wallet_balance', {
                headers: {Authorization: `Bearer ${credentials.apiKey}`},
                method: "POST",
            });
            // console.log('Sendchamp Auth Response:', await res.clone().text());
            // return res.ok;
            if (!res.ok) return '';
            const data = await res.json();
            // console.log('Sendchamp Wallet balance:', data);
            return true;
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


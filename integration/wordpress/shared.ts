import { CustomAuth } from '@opendashboard-inc/integration-core';

export const wordpressAuth: CustomAuth = {
    type: 'custom',
    fields: {
        baseUrl: {
            label: 'Base URL',
            type: 'string',
            description: 'Your WordPress site base URL, e.g. https://example.com',
        },
        username: {
            label: 'Username',
            type: 'string',
            description: 'WordPress username',
        },
        password: {
            label: 'Password',
            type: 'password',
            description: 'Application password (recommended over regular password)',
        },
    },
    verify: async (credentials) => {
        try {
            const res = await fetch(`${credentials.baseUrl}/wp-json/wp/v2/users/me`, {
                headers: {
                    Authorization: `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`,
                },
            });

            return res.ok;
        } catch (err) {
            return false;
        }
    },
};

import { IntegrationDefinition } from '@opendashboard-inc/integration-core';
import { onRowAdded } from './triggers/onRowAdded';
import { onRowUpdated } from './triggers/onRowUpdated';
import { findRows } from './actions/findRows';
import { findRow } from './actions/findRow';
import { insertRows } from './actions/insertRows';
import { updateRows } from './actions/updateRows';
import { deleteRows } from './actions/deleteRows';
import { customApiCall } from './actions/customApiCall';

const GoogleSheetsIntegration: IntegrationDefinition = {
    name: 'google-sheets',
    displayName: 'Google Sheets',
    icon: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Sheets_2020_Logo.svg',
    description: 'Read, write, and update Google Sheets using triggers and actions.',

    auth: {
        type: 'custom',
        fields: {
            apiKey: {
                label: 'API Key',
                type: 'password',
                description: 'Enter the API key for accessing your Google Sheet proxy.',
            },
        },
        verify: async (credentials) => {
            try {
                const res = await fetch('https://sheet-api.odashboard.com/ping', {
                    headers: {
                        Authorization: `Bearer ${credentials.apiKey}`,
                    },
                });
                return res.ok;
            } catch (e) {
                return false;
            }
        },
    },

    triggers: {
        onRowAdded,
        onRowUpdated,
    },

    actions: {
        findRows,
        findRow,
        insertRows,
        updateRows,
        deleteRows,
        customApiCall,
    },
};

export default GoogleSheetsIntegration;

import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {createPaymentPage} from './actions/createPaymentPage';
import {initializeTransaction} from './actions/initializeTransaction';
import {verifyTransaction} from './actions/verifyTransaction';
import {customApiCall} from './actions/customApiCall';
import {newTransactionTrigger} from './triggers/newTransaction';

const FlutterwaveIntegration: IntegrationDefinition = {
    name: 'flutterwave',
    displayName: 'Flutterwave',
    icon: 'https://opendashboard.app/assets/integrations/flutterwave.svg',
    description: 'Collect and manage payments via Flutterwave.',

    auth: {
        type: 'custom',
        fields: {
            apiKey: {
                label: 'Flutterwave Secret Key',
                type: 'password',
                description: 'Find your secret key in your Flutterwave dashboard.',
            },
        },
        verify: async ({apiKey}) => {
            try {
                const res = await fetch('https://api.flutterwave.com/v3/bill-categories', {
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                    },
                });
                return res.ok;
            } catch {
                return false;
            }
        },
    },

    actions: {
        createPaymentPage,
        initializeTransaction,
        verifyTransaction,
        customApiCall,
    },

    triggers: {
        newTransaction: newTransactionTrigger,
    },
};

export default FlutterwaveIntegration;

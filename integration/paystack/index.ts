import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {createPaymentPage} from './actions/createPaymentPage';
import {initializeTransaction} from './actions/initializeTransaction';
import {verifyTransaction} from './actions/verifyTransaction';
import {customAPICall} from './actions/customAPICall';
import {paystackAuth} from "./shared";
import {onNewTransaction} from "./triggers/onNewTransaction";

const PaystackIntegration: IntegrationDefinition = {
    name: 'paystack',
    displayName: 'Paystack',
    icon: 'https://opendb-app.nyc3.cdn.digitaloceanspaces.com/integrations/paystack.png',
    description: 'Connect to Paystack for payment processing, transaction verification, and more.',
    auth: paystackAuth,
    actions: {
        createPaymentPage,
        initializeTransaction,
        verifyTransaction,
        customAPICall,
    },
    triggers: {
        onNewTransaction,
    },
};

export default PaystackIntegration;

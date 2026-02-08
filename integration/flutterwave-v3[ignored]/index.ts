import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {customAPICall} from './actions/customAPICall';
import {flutterwaveAuth} from "./shared";
import {onNewTransaction} from "./triggers/onNewTransaction";
import {verifyTransaction} from "./actions/verifyTransaction";

const FlutterwaveIntegration: IntegrationDefinition = {
    name: 'flutterwave',
    displayName: 'Flutterwave',
    icon: 'https://opendashboard.app/assets/integrations/flutterwave.svg',
    description: 'Connect to Flutterwave for payment processing, transaction verification, and more.',
    auth: flutterwaveAuth,
    actions: {
        // initializeTransaction,
        verifyTransaction,
        customAPICall,
    },
    triggers: {
        onNewTransaction,
    },
};

export default FlutterwaveIntegration;

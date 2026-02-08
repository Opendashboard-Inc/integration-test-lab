import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {SendchampAuth} from "./shared";
import {customAPICall} from "./actions/customAPICall";
import {sendSMS} from "./actions/sendSMS";
import {sendWhatsAppMessage} from "./actions/sendWhatsAppMessage";
import {sendEmail} from "./actions/sendEmail";

const SendGridIntegration: IntegrationDefinition = {
    name: 'sendchamp',
    displayName: 'Sendchamp',
    icon: 'https://opendashboard.app/assets/integrations/sendchamp.jpeg',
    description: 'Send SMS, WhatsApp messages and more with Sendchamp.',
    auth: SendchampAuth,
    actions: {
        sendSMS, customAPICall,
        // sendEmail, sendWhatsAppMessage,
    },
    triggers: {},
};

export default SendGridIntegration;

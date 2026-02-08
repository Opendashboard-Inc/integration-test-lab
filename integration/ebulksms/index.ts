import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {EbulkSMSAuth} from "./shared";
import {customAPICall} from "./actions/customAPICall";
import {sendSMS} from "./actions/sendSMS";

const EbulkSMSIntegration: IntegrationDefinition = {
    name: 'ebulksms',
    displayName: 'EbulkSMS',
    icon: 'https://opendb-app.nyc3.cdn.digitaloceanspaces.com/integrations/ebulksms.png',
    description: 'Send SMS, WhatsApp messages and more with EbulkSMS.',
    auth: EbulkSMSAuth,
    actions: {
        sendSMS, customAPICall,
        // sendEmail, sendWhatsAppMessage,
    },
    triggers: {},
};

export default EbulkSMSIntegration;

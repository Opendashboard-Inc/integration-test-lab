import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {TwilioAuth} from "./shared";
import {customAPICall} from "./actions/customAPICall";
import {sendSms} from "./actions/sendSms";
import {sendWhatsapp} from "./actions/sendWhatsapp";

const TwilioIntegration: IntegrationDefinition = {
    name: 'twilio',
    displayName: 'Twilio',
    icon: 'https://opendashboard.app/assets/integrations/twilio.svg',
    description: 'Send SMS, WhatsApp messages and more with Twilio.',
    auth: TwilioAuth,
    actions: {
        customAPICall, sendSms, sendWhatsapp
    },
    triggers: {},
};

export default TwilioIntegration;

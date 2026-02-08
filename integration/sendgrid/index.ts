import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {SendGridAuth} from "./shared";
import {sendEmail} from "./actions/sendEmail";
import {customAPICall} from "./actions/customAPICall";
import {sendTemplateEmail} from "./actions/sendTemplateEmail";

const SendGridIntegration: IntegrationDefinition = {
    name: 'sendgrid',
    displayName: 'SendGrid',
    icon: 'https://opendashboard.app/assets/integrations/sendgrid.svg',
    description: 'Connect to SendGrid for sending marketing and transactional emails.',
    auth: SendGridAuth,
    actions: {
        sendEmail, sendTemplateEmail, customAPICall
    },
    triggers: {},
};

export default SendGridIntegration;

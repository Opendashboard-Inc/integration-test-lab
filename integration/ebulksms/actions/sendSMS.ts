import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {generateUUID} from "../shared";

export interface SendSMSInput {
    to: string;
    message: string;
    sender: string;
    flash?: '0' | '1';
    dndsender?: boolean;
    enableDeliveryReport?: boolean;
}

export const sendSMS: Action<SendSMSInput, any> = {
    identifier: 'sendSMS',
    displayName: 'Send SMS',
    description: 'Send an SMS via EbulkSMS.',
    intent: 'create',
    props: {
        sender: Property.ShortText({
            displayName: 'Sender',
            required: true,
            description: 'Your chosen sender name (alphanumeric, max 11 characters) or numeric sender name (max 14 characters).',
        }),
        message: Property.LongText({
            displayName: 'Message',
            required: true,
            description: 'The SMS content to send. Single page message is 160 characters, maximum of 4 pages with 612 characters',
        }),
        to: Property.ShortText({
            displayName: 'Recipient Phone Numbers',
            required: true,
            description: 'Recipient phone number separated by commas (in international format, e.g. +234...).',
        }),
        flash: Property.StaticDropdown({
            displayName: 'Flash Message',
            defaultValue: '0',
            options: [
                {label: 'Normal SMS', value: '0'},
                {label: 'Flash message', value: '1'},
            ],
            description: 'Flash messages appear directly on the main screen but are not saved to the recipient\'s device.',
        }),
        dndsender: Property.Switch({
            displayName: 'DND Sender',
            defaultValue: false,
            description: 'Enable delivery to MTN DND (Do Not Disturb) numbers (2 units per message by default). If disabled, it will not send to MTN DND numbers(1 unit per message).',
        }),
        enableDeliveryReport: Property.Switch({
            displayName: 'Enable Delivery Report',
            defaultValue: false,
            description: 'Enable delivery reports for the SMS. If enabled, a unique message ID will be included for each recipient in the JSON data.',
        }),
    },
    async run({propsValue, auth}) {
        const {to, message, sender} = propsValue;
        const toList = to.split(',').map(num => num.trim()).filter(Boolean);

        if (!message) throw new Error('Message content is required.');
        if (!sender) throw new Error('Sender name is required.');
        if (!toList.length) throw new Error('At least one recipient phone number is required.');

        const username = auth.username;
        const apiKey = auth.apiKey;

        const payload: Record<string, any> = {
            SMS: {
                auth: {
                    username: username,
                    apikey: apiKey,
                },
                message: {
                    sender: sender,
                    messagetext: message,
                    flash: propsValue.flash || '0',
                    dndsender: propsValue.dndsender ? '1' : '0',
                },
                recipients: {
                    gsm: toList.map((msidn, index) => {
                        const data: { msidn: string, msgid?: string } = {
                            msidn: msidn,
                        }
                        if (propsValue.enableDeliveryReport) {
                            data.msgid = generateUUID()
                        }
                        return data
                    }),
                },
            }
        };

        console.log("Props sent to EbulkSMS:", JSON.stringify(propsValue, null, 2));
        console.log("Payload sent to EbulkSMS:", JSON.stringify(payload, null, 2));

        const res = await integrationFetch('https://api.ebulksms.com/sendsms.json', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(JSON.stringify(data) || 'Failed to send SMS.');

        return data;
    }
};

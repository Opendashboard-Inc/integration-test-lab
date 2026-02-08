import { Trigger } from './index';

interface WebhookTriggerProps {
    identifier: string;
    displayName: string;
    description?: string;
    props?: any;
    onWebhook: (args: { req: any; propsValue: any }) => Promise<{ success: boolean; data?: any }>;
}

export function WebhookTrigger({
                                   identifier,
                                   displayName,
                                   description,
                                   props,
                                   onWebhook,
                               }: WebhookTriggerProps): Trigger<any, any> {
    return {
        type: 'WEBHOOK',
        identifier,
        displayName,
        description,
        props,
        run: async ({ req, propsValue }: any) => {
            const result = await onWebhook({ req, propsValue });
            return [result];
        },
    };
}

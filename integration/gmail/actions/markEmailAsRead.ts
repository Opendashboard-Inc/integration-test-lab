import { Action, Property, integrationFetch } from '@opendashboard-inc/integration-core';

interface Input {
    messageId: string;
}

interface Output {
    success: boolean;
}

export const markEmailAsRead: Action<Input, Output> = {
    identifier: 'markEmailAsRead',
    displayName: 'Mark Email as Read',
    description: 'Removes the UNREAD label from a specific email by message ID.',
    intent: 'update',
    props: {
        messageId: Property.ShortText({
            displayName: 'Message ID',
            description: 'The Gmail message ID of the email to mark as read.',
            required: true,
        }),
    },
    run: async ({ propsValue, auth }) => {
        const res = await integrationFetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${propsValue.messageId}/modify`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    removeLabelIds: ['UNREAD'],
                }),
            }
        );

        if (!res.ok) {
            throw new Error(`Failed to mark email as read: ${res.statusText}`);
        }

        return { success: true };
    },
};

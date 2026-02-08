import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {labelIds} from '../common';

interface Input {
    draftId: string;
    labelIds?: string[];
}

interface Output {
    messageId: string;
}

export const sendDraft: Action<Input, Output> = {
    identifier: 'sendDraft',
    displayName: 'Send Draft',
    description: 'Send a previously saved draft email from your Gmail account, with optional labels applied.',
    intent: 'update',
    props: {
        draftId: Property.ShortText({
            displayName: 'Draft ID',
            description: 'The ID of the Gmail draft to send',
            required: true,
        }),
        labelIds,
    },

    run: async ({propsValue, auth}) => {
        const {draftId, labelIds = []} = propsValue;

        // Step 1: Fetch the draft to get original labels
        const draftRes = await integrationFetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/drafts/${draftId}`,
            {
                headers: {
                    Authorization: `Bearer ${auth.access_token}`,
                },
            }
        );
        const draftData = await draftRes.json();

        // Step 2: Send the draft
        const res = await integrationFetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({id: draftId}),
        });
        const data = await res.json();

        // Step 3: Apply merged labels (original + new)
        const originalLabels: string[] = (draftData?.message?.labelIds || []).filter((label: string) => label !== 'DRAFT');
        const finalLabels = Array.from(new Set([...originalLabels, ...labelIds]));


        if (finalLabels.length > 0) {
            await integrationFetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${data.id}/modify`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${auth.access_token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({addLabelIds: finalLabels}),
                }
            );
        }

        return {
            messageId: data.id,
        };
    },
};

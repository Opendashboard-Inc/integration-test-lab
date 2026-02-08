import {Action, integrationFetch, Property} from '@opendashboard-inc/integration-core';
import {getPageAccessToken, pageId} from '../common';

interface Input {
    pageId: string;
    postId: string;
}

export const deletePost: Action<Input, any> = {
    identifier: 'deletePost',
    displayName: 'Delete Post',
    description: 'Delete a Facebook Page post',
    intent: "delete",
    props: {
        pageId,
        postId: Property.ShortText({
            displayName: 'Post ID',
            description: 'The ID of the Facebook post to delete',
            required: true,
        }),
    },
    run: async ({auth, propsValue, store}) => {
        const {pageId, postId} = propsValue;
        // Retrieve the Page access token using the user access token and the selected page.
        const pageAccessToken = await getPageAccessToken(auth.access_token, pageId, store);

        // Make the DELETE request to the Graph API.
        const res = await integrationFetch(`https://graph.facebook.com/v17.0/${postId}?access_token=${pageAccessToken}`, {
            method: 'DELETE',
        });

        // Return the full JSON response.
        return await res.json();
    },
};

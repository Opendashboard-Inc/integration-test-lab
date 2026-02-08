// facebookPage/index.ts
import {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {createPost} from './actions/createPost';
import {getPostAnalytics} from './actions/getPostAnalytics';
import {getPosts} from './actions/getPosts';
import {deletePost} from "./actions/deletePost";

const FacebookPageIntegration: IntegrationDefinition = {
    name: 'facebook-page',
    displayName: 'Facebook Page',
    description: 'Manage and analyze your Facebook Page content.',
    icon: 'https://opendashboard.app/assets/integrations/facebook.svg',
    auth: {
        type: 'oauth2',
        authUrl: 'https://www.facebook.com/v17.0/dialog/oauth',
        tokenUrl: 'https://graph.facebook.com/v17.0/oauth/access_token',
        scopes: ['pages_manage_posts', 'pages_read_engagement', 'pages_show_list'],
        identity: async (credentials) => {

            return ''
        }
    },
    actions: {
        createPost,
        getPostAnalytics,
        getPosts,
        deletePost
    },
};
export default FacebookPageIntegration;
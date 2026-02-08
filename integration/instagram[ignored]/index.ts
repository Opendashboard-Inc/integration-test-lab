// integrations/instagram/index.ts
import {createIntegration} from '@opendashboard-inc/integration-core';
import {createInstagramPost} from './actions/createInstagramPost';
import {getInstagramInsights} from './actions/getInstagramInsights';
import {listInstagramMedia} from './actions/listInstagramMedia';

export default createIntegration({
    name: 'instagram',
    displayName: 'Instagram - WIP Untested',
    icon: 'https://opendashboard.app/assets/integrations/instagram.svg',
    description: 'Connect to Instagram Business to publish content and track performance.',
    author: 'Opendashboard',
    auth: {
        type: 'oauth2',
        authUrl: 'https://www.instagram.com/oauth/authorize',
        tokenUrl: 'https://graph.facebook.com/v17.0/oauth/access_token',
        scopes: [
            'instagram_business_basic',
            'instagram_business_manage_messages',
            'instagram_business_content_publish',
            'instagram_business_manage_insights',
        ],
    },
    actions: {
        createInstagramPost,
        getInstagramInsights,
        listInstagramMedia,
    },
});

// integrations/youtube/index.ts

import {createIntegration} from '@opendashboard-inc/integration-core';
import {uploadVideo} from './actions/uploadVideo';
import {getVideoDetails} from './actions/getVideoDetails';
import {getChannelAnalytics} from './actions/getChannelAnalytics';
import {listVideos} from './actions/listVideos';
import {updateVideoPrivacy} from './actions/updateVideoPrivacy';

export default createIntegration({
    name: 'youtube',
    displayName: 'YouTube',
    description: 'Manage and publish videos to your YouTube channel.',
    icon: 'https://opendashboard.app/assets/integrations/youtube.svg',
    author: 'Opendashboard',
    auth: {
        type: 'oauth2',
        authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        scopes: [
            'https://www.googleapis.com/auth/youtube.upload',
            'https://www.googleapis.com/auth/youtube.readonly',
            'https://www.googleapis.com/auth/youtube.force-ssl',
        ],
    },
    actions: {
        uploadVideo,
        getVideoDetails,
        listVideos,
        getChannelAnalytics,
        updateVideoPrivacy,
    },
});

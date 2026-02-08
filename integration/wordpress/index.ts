import {createIntegration} from '@opendashboard-inc/integration-core';
import {wordpressAuth} from './shared';
import {createPost} from './actions/createPost';
import {deletePost} from './actions/deletePost';
import {getCategories} from './actions/getCategories';
import {getPost} from './actions/getPost';
import {getPosts} from './actions/getPosts';
import {getUsers} from './actions/getUsers';
import {updatePost} from './actions/updatePost';
import {onPostCreated} from './triggers/onPostCreated';
import {onPostUpdated} from './triggers/onPostUpdated';

export default createIntegration({
    name: 'wordpress',
    displayName: 'WordPress',
    description: 'Integrate with WordPress website',
    icon: 'https://opendashboard.app/assets/integrations/wordpress.svg',
    auth: wordpressAuth,
    actions: {
        createPost,
        deletePost,
        getCategories,
        getPost,
        getPosts,
        getUsers,
        updatePost,
    },
    triggers: {
        onPostCreated,
        onPostUpdated,
    },
});

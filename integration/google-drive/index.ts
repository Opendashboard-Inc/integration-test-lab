import {IntegrationDefinition, OAuth2Auth} from '@opendashboard-inc/integration-core';
import {listFiles} from "./actions/listFiles";
import {uploadFile} from "./actions/uploadFile";
import {createFolder} from "./actions/createFolder";
import {deleteFile} from "./actions/deleteFile";
import {getFileMetadata} from "./actions/getFileMetadata";
import {onFileCreated} from "./triggers/onFileCreated";
import {onFileUpdated} from "./triggers/onFileUpdated";
import {getDownloadLink} from "./actions/getDownloadLink";
import {updateFilePermission} from "./actions/updateFilePermission";

const googleDriveAuth: OAuth2Auth = {
    type: 'oauth2',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: [
        'https://www.googleapis.com/auth/drive',
    ],
    extraAuthParams: {
        access_type: 'offline', // ensures refresh token is received
        prompt: 'consent',      // ensures re-consent to get refresh token
    },
}
const GoogleDriveIntegration: IntegrationDefinition = {
    name: 'google-drive',
    displayName: 'Google Drive',
    description: 'Access and manage files in your Google Drive',
    icon: 'https://opendashboard.app/assets/integrations/google-drive.svg',
    auth: googleDriveAuth,
    actions: {
        listFiles,
        uploadFile,
        createFolder,
        deleteFile,
        getFileMetadata,
        getDownloadLink,
        updateFilePermission
    },

    triggers: {
        onFileCreated,
        onFileUpdated,
    },
};

export default GoogleDriveIntegration;

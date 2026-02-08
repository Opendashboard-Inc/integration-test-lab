import {Action, commonAPIRequest, CommonAPIRequestInput, CommonAPIRequestOutput} from '@opendashboard-inc/integration-core';

export const sendHttpRequest: Action<CommonAPIRequestInput, CommonAPIRequestOutput> = commonAPIRequest


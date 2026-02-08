import {Action, AnyProperty, commonAPIRequest, CommonAPIRequestInput, CommonAPIRequestOutput, IntegrationError} from "@opendashboard-inc/integration-core";


const apiCall: Action<CommonAPIRequestInput, CommonAPIRequestOutput> = {
    ...commonAPIRequest,
    identifier: 'customAPICall',
    displayName: 'Custom API Call',
    description: 'Make a custom API call to Twilio.',
    requireAuth: true,
}
apiCall.displayName = 'Custom API Call';
(apiCall.props as Record<string, AnyProperty>)['url'].defaultValue = 'https://api.twilio.com/2010-04-01/Accounts';
apiCall.run = async (context) => {
    const {propsValue, auth} = context;

    const {accountSid, authToken} = auth;
    if (!accountSid || !authToken) {
        throw new IntegrationError('Twilio Account SID and Auth Token are required.');
    }
    // Set the authorization header
    propsValue.headers = [
        ...(propsValue.headers || []),
        {key: 'Authorization', value: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64')},
    ];
    // Call the common API request function
    return commonAPIRequest.run(context);
}

export const customAPICall = apiCall
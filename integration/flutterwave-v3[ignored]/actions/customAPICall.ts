import {Action, AnyProperty, commonAPIRequest, CommonAPIRequestInput, CommonAPIRequestOutput} from "@opendashboard-inc/integration-core";

const apiCall: Action<CommonAPIRequestInput, CommonAPIRequestOutput> = {
    ...commonAPIRequest,
    identifier: 'customAPICall',
    displayName: 'Custom API Call',
    description: 'Make a custom API call to Paystack.',
    requireAuth: true,
}
apiCall.displayName = 'Custom API Call';
(apiCall.props as Record<string, AnyProperty>)['url'].defaultValue = 'https://api.flutterwave.com/v3/transactions';
apiCall.run = async (context) => {
    const {propsValue, auth} = context;
    if (!auth || !auth.apiKey) {
        throw new Error('API key is required for authentication');
    }
    // Set the authorization header
    propsValue.headers = [
        ...(propsValue.headers || []),
        {key: 'Authorization', value: `Bearer ${auth.apiKey}`},
    ];
    // Call the common API request function
    return commonAPIRequest.run(context);
}

export const customAPICall = apiCall
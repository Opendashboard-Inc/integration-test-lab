import {Action, createAction, integrationFetch, Property} from "../index";

export interface CommonAPIRequestInput {
    url: string;
    method: string;
    headers?: { key: string; value: string }[];
    contentType: string;
    jsonBody?: any;
    formFields?: { key: string; value: string }[];
}

export interface CommonAPIRequestOutput {
    status: number;
    body: any;
}


export const commonAPIRequest: Action<CommonAPIRequestInput, CommonAPIRequestOutput> = createAction({
    identifier: 'sendHttpRequest',
    displayName: 'Send HTTP Request',
    description: 'Sends an HTTP request to a specified URL using JSON or form data.',
    requireAuth: false,
    intent: 'create',
    props: {
        url: Property.ShortText({
            displayName: 'Request URL',
            required: true,
        }),
        method: Property.StaticDropdown({
            displayName: 'HTTP Method',
            required: true,
            options: [
                {label: 'GET', value: 'GET'},
                {label: 'POST', value: 'POST'},
                {label: 'PUT', value: 'PUT'},
                {label: 'PATCH', value: 'PATCH'},
                {label: 'DELETE', value: 'DELETE'},
            ],
            defaultValue: 'POST',
        }),
        headers: Property.KeyValueArray({
            displayName: 'Headers',
        }),
        contentType: Property.StaticDropdown({
            displayName: 'Content-Type',
            required: true,
            options: [
                {label: 'JSON', value: 'application/json'},
                {label: 'Form URL Encoded', value: 'application/x-www-form-urlencoded'},
                {label: 'Multipart FormData', value: 'multipart/form-data'},
            ],
            defaultValue: 'application/json',
        }),
        jsonBody: Property.Json({
            displayName: 'JSON Body',
            visibleIf: {
                not: {
                    any: [
                        {key: 'contentType', equals: 'multipart/form-data'},
                        {key: 'contentType', equals: 'application/x-www-form-urlencoded'}
                    ]
                }
            }
        }),
        formFields: Property.KeyValueArray({
            displayName: 'Form Fields',
            visibleIf: {
                any: [
                    {key: 'contentType', equals: 'application/x-www-form-urlencoded'},
                    {key: 'contentType', equals: 'multipart/form-data'}
                ]
            }
        }),
    },
    sampleData: {
        status: 200,
        body: {success: true},
    },
    run: async ({propsValue}) => {
        const {url, method, headers, contentType, jsonBody, formFields} = propsValue;

        const reqHeaders: Record<string, string> = {};
        (headers || []).forEach(({key, value}) => {
            if (key) reqHeaders[key] = value;
        });

        reqHeaders['Content-Type'] = contentType;

        let body: any;

        if (contentType === 'application/json') {
            body = jsonBody || "{}";
        } else if (contentType === 'application/x-www-form-urlencoded') {
            body = new URLSearchParams(
                (formFields || []).reduce((acc: any, {key, value}) => {
                    if (key) acc[key] = value;
                    return acc;
                }, {})
            ).toString();
        } else if (contentType === 'multipart/form-data') {
            const form = new FormData();
            (formFields || []).forEach(({key, value}) => {
                if (key) form.append(key, value);
            });
            body = form;
            delete reqHeaders['Content-Type']; // Let runtime handle boundary
        }

        const res = await integrationFetch(url, {
            method,
            headers: reqHeaders,
            body: ['GET', 'HEAD'].includes(method) ? undefined : body,
        });

        const contentTypeRes = res.headers.get('content-type');
        const isJson = contentTypeRes?.includes('application/json');
        const responseBody = isJson ? await res.json() : await res.text();

        return {
            status: res.status,
            body: responseBody,
        };
    },
});

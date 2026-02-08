import {Property, Trigger} from "@opendashboard-inc/integration-core";


export const onFormSubmission: Trigger<any, any> = {
    identifier: 'onFormSubmission',
    displayName: 'On Form Submission',
    description: 'Triggered when a new Google Form response is submitted',
    type: 'POLLING',
    props: {
        formId: Property.Dropdown({
            displayName: 'Choose Form',
            description: 'Select the Google Form to monitor for new submissions',
            required: true,
            options: async ({auth}) => {
                const queryParts = [
                    "mimeType='application/vnd.google-apps.form'",
                    "trashed=false",
                    "'me' in owners"
                ];

                const q = encodeURIComponent(queryParts.join(" and "));
                const fields = encodeURIComponent("nextPageToken, files(id,name)");
                const baseUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000`;

                let forms: any[] = [];
                let pageToken = '';

                do {
                    const url = pageToken ? `${baseUrl}&pageToken=${pageToken}` : baseUrl;

                    const res = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${auth.access_token}`,
                        },
                    });

                    if (!res.ok) {
                        throw new Error(`Failed to fetch Google Forms: ${await res.text()}`);
                    }

                    const data = await res.json();
                    forms = forms.concat(data.files || []);
                    pageToken = data.nextPageToken || '';
                } while (pageToken);

                return forms.map((file) => ({
                    label: file.name,
                    value: file.id,
                }));
            }
        })
    },


    onEnabled: async ({store}) => {
        const existing = await store.get('workflow', 'lastReceivedTime');
        if (!existing) {
            await store.set('workflow', 'lastReceivedTime', Date.now());
        }
    },

    run: async ({auth, propsValue, store}) => {
        const {formId} = propsValue;
        const lastReceived = Number(await store.get('workflow', 'lastReceivedTime') || 0);

        const responses = await fetchFormResponses({
            formId,
            accessToken: auth.access_token,
            afterTimestamp: lastReceived,
            sort: 'asc', // oldest first so we preserve order
        });

        const newEvents = responses.map((res) => {
            const ts = new Date(res.createTime).getTime();
            return {
                id: ts.toString(),
                payload: res,
            };
        });

        const latest = Math.max(...newEvents.map(e => Number(e.id)), lastReceived);
        if (newEvents.length > 0) {
            await store.set('workflow', 'lastReceivedTime', latest);
        }

        return newEvents;
    },
    test: async ({auth, propsValue}) => {
        const {formId} = propsValue;
        const responses = await fetchFormResponses({
            formId,
            accessToken: auth.access_token,
            sort: 'desc',
            maxResults: 10,
        });

        return responses.map((res, i) => ({
            id: new Date(res.createTime).getTime().toString(),
            payload: res,
        }));
    }
};


type FetchFormResponsesOptions = {
    afterTimestamp?: number;
    accessToken: string;
    formId: string;
    maxResults?: number;
    sort: 'asc' | 'desc'; // asc = oldest first (for run), desc = newest first (for test)
};

async function fetchFormResponses({
                                      accessToken,
                                      formId,
                                      afterTimestamp,
                                      maxResults,
                                      sort,
                                  }: FetchFormResponsesOptions): Promise<any[]> {
    let responses: any[] = [];
    let pageToken = '';
    const filter = afterTimestamp
                   ? `timestamp > ${new Date(afterTimestamp).toISOString()}`
                   : '';

    do {
        const queryParams = new URLSearchParams();
        if (filter) queryParams.set('filter', filter);
        if (pageToken) queryParams.set('pageToken', pageToken);

        const url = `https://forms.googleapis.com/v1/forms/${formId}/responses?${queryParams.toString()}`;
        const res = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to fetch form responses: ${err}`);
        }

        const data = await res.json();
        const batch = data.responses || [];
        responses.push(...batch);
        pageToken = data.nextPageToken || '';

        // Exit early if we hit the max
        if (maxResults && responses.length >= maxResults) {
            responses = responses.slice(0, maxResults);
            break;
        }
    } while (pageToken);

    // Sort responses by createTime
    responses.sort((a, b) => {
        const aTime = new Date(a.createTime).getTime();
        const bTime = new Date(b.createTime).getTime();
        return sort === 'asc' ? aTime - bTime : bTime - aTime;
    });

    return responses;
}

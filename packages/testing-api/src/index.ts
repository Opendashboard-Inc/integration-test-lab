import express from 'express';
import cors from 'cors';
import {ConnectionAPI, createCoreApi, decodeState, encodeState, getIntegrationVar, OAuth2Configs, RunStepParams} from '@opendashboard-inc/integration-core-api';
import path from 'path';
import {deleteConnection, deleteInStore, getConnection, getConnections, getInStore, getTriggerState, saveConnection, saveInStore, setTriggerState} from "./connection";
import {IntegrationDefinition, IntegrationFile, IntegrationFilesAPI, IntegrationParams, IntegrationStoreAPI, IntegrationStoreScope} from "@opendashboard-inc/integration-core";
import fs from "fs";
import {v4 as uuidv4} from 'uuid';
import {ResolveDropdownParams} from "@opendashboard-inc/integration-core-api/src";

const args = process.argv.slice(2);
const integrationsPath = args.find((arg) => !arg.startsWith('--')) || '../../integration';

const app = express();
app.use(cors());
app.use(express.json());

const asString = (val: any): string =>
    Array.isArray(val) ? val[0] : (val ?? '').toString();

const getOAuth2Configs = (integrationName: string, {clientId, clientSecret}: { clientId?: string, clientSecret?: string } = {}): OAuth2Configs => {
    const credentials = {
        clientId: clientId ? clientId : getIntegrationVar(integrationName, 'CLIENT_ID'),
        clientSecret: clientSecret ? clientSecret : getIntegrationVar(integrationName, 'CLIENT_SECRET'),
    };
    let redirectUri = `http://localhost:3001/auth/oauth2/callback`;
    return {
        credentials,
        redirectUri
    }
}


const core = createCoreApi({
    getIntegrationEntryPath: async ({path: integrationPath}) => {
        // const preResolvedPath = integrationPath ? `${integrationPath}?d=${Date.now()}` : ''
        // const resolvedPath = path.resolve(preResolvedPath);
        // // 🧠 You can customize this if integrations are built into a dist folder later
        // console.log("Integration Paths: ", {integrationPath, preResolvedPath, resolvedPath})

        const resolvedPath = path.resolve(integrationPath || '');
        delete require.cache[require.resolve(resolvedPath)];

        return resolvedPath
    },
    getOAuth2Configs: async (integration) => {
        return getOAuth2Configs(integration)
    }
});


const filesAPI: IntegrationFilesAPI = {
    async write({fileName, data}: { fileName: string; data: Buffer }): Promise<IntegrationFile> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');

        const baseName = path.basename(fileName, path.extname(fileName));
        const ext = path.extname(fileName);
        const uuid = uuidv4();

        const folder = path.resolve(process.cwd(), '.data/files', year.toString(), month, day);
        const uniqueFileName = `${baseName}-${uuid}${ext}`;
        const filePath = path.join(folder, uniqueFileName);

        await fs.promises.mkdir(folder, {recursive: true});
        await fs.promises.writeFile(filePath, data);

        return {
            name: uniqueFileName,
            url: `http://localhost:3001/files/${year}/${month}/${day}/${encodeURIComponent(uniqueFileName)}`,
        };
    }
};

const logsAPI = (...args: any) => console.log(...args);

const storeAPI = (integration: string) => {
    const storeAPI: IntegrationStoreAPI = {
        async get<T>(scope: IntegrationStoreScope, key: string): Promise<T | null> {
            return await getInStore({integration, key, scope})
        },
        async set<T>(scope: IntegrationStoreScope, key: string, value: T): Promise<void> {
            return await saveInStore({integration, key, scope, value})
        },
        async delete(scope: IntegrationStoreScope, key?: string): Promise<void> {
            return await deleteInStore({integration, key, scope})
        },
    }
    return storeAPI
}

const connectionAPI: ConnectionAPI = {
    get: getConnection,
    save: saveConnection,
    delete: deleteConnection,
    OAuth2Configs: async (d) => getOAuth2Configs(d)
}

// async function buildContext({integrationPath, propsValue, connectionId}: { integrationPath: string; propsValue: Record<string, any>; connectionId?: string; }): Promise<IntegrationContext> {
//     const integration = await core.getIntegration({path: integrationPath});
//
//     const auth = integration.auth && connectionId
//                  ? (await getConnection(integration.name, connectionId))?.credentials || {}
//                  : {};
//
//     // console.log("[Build Context] ", {integrationPath, propsValue, connectionId, auth})
//
//     return {
//         propsValue,
//         auth,
//         store: storeAPI(integration.name),
//         files: filesAPI,
//         log: (...args: any) => console.log(...args),
//     };
// }

const getWebhookUrl = (integration: IntegrationDefinition, triggerName: string, connectionId?: string) => {
    return `http://localhost:3001/webhooks/${integration.name}/${triggerName}${connectionId ? `?connectionId=${connectionId}` : ''}`;
}

const buildRunStepParams = async (partial: {
    propsValue: any;
    payload?: any;
    integration: IntegrationParams;
    type: 'action' | 'trigger';
    name: string;
    mode?: 'run' | 'test';
    connectionId?: string;
}): Promise<RunStepParams<any>> => {
    const integration = await core.getIntegration(partial.integration);
    return {
        ...partial,
        store: storeAPI(integration.name),
        files: filesAPI,
        log: logsAPI,
        webhookUrl: getWebhookUrl(integration, partial.name, partial.connectionId),
        connection: connectionAPI,
    }
}

// === /integration/metadata ===
app.post('/integration/metadata', async (req, res) => {
    try {
        const {integrationPath} = req.body;

        const integration = await core.getIntegration({path: integrationPath});
        res.json({integration});
    } catch (err: any) {
        console.error('[Metadata Error]', err);
        res.status(500).json({error: err.message});
    }
});

// === /test/trigger ===
app.post('/test/trigger', async (req, res) => {
    try {
        const {integrationPath, triggerName, propsValue, connectionId, mode} = req.body;

        const result = await core.runStep(await buildRunStepParams({
            propsValue,
            integration: {path: integrationPath},
            type: 'trigger',
            name: triggerName,
            mode: mode === 'run' ? 'run' : 'test',
            connectionId,
        }))

        res.json({success: true, result});
    } catch (err: any) {
        console.error('[Trigger Test Error]', err);
        res.status(500).json({error: err.message});
    }
});

// === /test/action ===
app.post('/test/action', async (req, res) => {
    try {
        const {integrationPath, actionName, propsValue, connectionId, mode} = req.body;

        const result = await core.runStep(await buildRunStepParams({
            propsValue,
            integration: {path: integrationPath},
            type: 'action',
            name: actionName,
            mode: mode === 'run' ? 'run' : 'test',
            connectionId,
        }));


        res.json({success: true, result});
    } catch (err: any) {
        console.error('[Action Test Error]', err);
        res.status(500).json({error: err.message});
    }
});

// === /integration/action ===
app.get('/integration/action', async (req, res) => {
    const integrationPath = asString(req.query.path);
    const actionName = asString(req.query.action);

    try {
        const integration = await core.getIntegration({path: integrationPath});
        const action = integration.actions?.[actionName];

        if (!action) {
            res.status(404).json({error: 'Action not found'});
            return;
        }

        res.json({
            props: action.props || {},
            description: action.description,
        });
    } catch (err) {
        console.error('[Action Metadata Error]', err);
        res.status(500).json({error: 'Failed to load action'});
    }
});

// === /integration/options ===
app.get('/integration/options', async (req, res) => {
    const integrationPath = asString(req.query.path);
    const key = asString(req.query.key);
    const action = asString(req.query.action);
    const trigger = asString(req.query.trigger);
    const connectionId = asString(req.query.connectionId);
    const propsValue = JSON.parse(req.query.propsValue as string || '{}');

    try {
        const runStepParams = await buildRunStepParams({
            propsValue,
            integration: {path: integrationPath},
            type: action ? 'action' : 'trigger',
            name: action || trigger,
            mode: 'run',
            connectionId,
        })
        const params: ResolveDropdownParams = {
            ...runStepParams,
            key,
        }
        const result = await core.resolveDropdownOptions(params);

        res.json(result);
    } catch (err) {
        console.error('[Dropdown Error]', err);
        res.status(500).json({error: 'Failed to resolve dropdown options'});
    }
});

app.get('/connections', async (req, res) => {
    const {integrationPath} = req.query;

    if (!integrationPath || typeof integrationPath !== 'string') {
        res.status(400).json({error: 'Missing integrationPath'});
        return
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});
        const credentials = await getConnections(integration.name);
        if (!credentials) {
            res.status(404).json({error: 'No saved credentials found'});
            return
        }
        res.json(credentials);
    } catch (err: any) {
        console.error(err);
        res.status(500).json({error: err.message || 'Internal error'});
    }
    return
});

// ✅ POST verify + save connection
app.post('/connections/verify', async (req, res) => {
    const {
        integrationPath,
        credentials,
        id: optionalId,
        name,
    } = req.body;

    if (
        !integrationPath ||
        !credentials ||
        typeof credentials !== 'object' ||
        !name
    ) {
        res.status(400).json({error: 'Missing or invalid integrationPath, credentials, or name'});
        return;
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});

        const identity = await core.verifyAuth({
            integration: {path: integrationPath},
            credentials,
            saveConnection: async (props) => {
                console.log("Saving connection", props);
                await saveConnection({
                    integration: integration.name,
                    credentials,
                    id: optionalId,
                    identity: props.identity || '',
                    name,
                });
            },
        });

        console.log("[Verify Connection] ", {integrationPath, credentials, identity})

        if (!identity) {
            res.status(401).json({error: 'Invalid credentials'});
            return;
        }

        res.json({success: true});
    } catch (err: any) {
        console.error(err);
        res.status(500).json({error: err.message || 'Internal error'});
    }
});

app.delete('/connections', async (req, res) => {
    const {integrationPath, id = ''} = req.body;

    if (!integrationPath || typeof integrationPath !== 'string') {
        res.status(400).json({error: 'Missing integrationPath'});
        return
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});
        await deleteConnection(integration.name, id);
        res.json({success: true});
    } catch (err: any) {
        res.status(500).json({error: err.message || 'Internal error'});
    }
});

app.get('/integrations/list', (req, res) => {
    const basePath = req.query.path as string;

    if (!basePath) {
        res.status(400).json({error: 'Missing path query parameter'});
        return;
    }

    try {
        const entries = fs.readdirSync(basePath, {withFileTypes: true});

        const integrations = entries
            .filter((entry) => entry.isDirectory())
            .map((entry) => {
                const fullDir = path.join(basePath, entry.name);
                const hasIndex =
                    fs.existsSync(path.join(fullDir, 'index.ts')) ||
                    fs.existsSync(path.join(fullDir, 'index.js'));

                return hasIndex
                       ? {
                        name: entry.name,
                        path: path.join(fullDir, 'index.ts'), // Default to index.ts (you can switch to .js if needed)
                    }
                       : null;
            })
            .filter(Boolean); // remove nulls

        res.json({integrations});
    } catch (err: any) {
        console.error('[Read integrations dir error]', err);
        res.status(500).json({error: 'Failed to read directory'});
    }
});

app.use('/files', express.static(path.resolve(process.cwd(), '.data/files')));

app.get('/auth/oauth2/redirect', async (req, res) => {
    const {integrationPath, connectionName, clientId, clientSecret} = req.query;

    if (!integrationPath || typeof integrationPath !== 'string') {
        res.status(400).json({error: 'Missing integrationPath'});
        return;
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});

        const encodedState = encodeState({
            connectionName: (connectionName || integration.displayName).toString(),
            clientId: typeof clientId === 'string' ? clientId : undefined,
            clientSecret: typeof clientSecret === 'string' ? clientSecret : undefined,
            integrationParams: {path: integrationPath}
        });

        const {credentials, redirectUri} = getOAuth2Configs(integration.name, {
            clientSecret: typeof clientSecret === 'string' ? clientSecret : '',
            clientId: typeof clientId === 'string' ? clientId : '',
            // integrationParams: {path: integrationPath}
        })

        const url = core.getOAuth2RedirectURL({
            integration,
            state: encodedState,
            credentials,
            redirectUri,
        });

        res.json({url});
    } catch
        (err: any) {
        console.error('[OAuth2 Redirect Error]', err);
        res.status(500).json({error: err.message});
    }
});

app.get('/auth/oauth2/callback', async (req, res) => {
    const {state} = req.query;

    if (typeof state !== 'string') {
        res.status(400).send('Missing integrationPath or state');
        return;
    }

    try {
        const stateData = decodeState(state);
        const params = stateData.integrationParams;

        const integrationPath = params?.path || '';

        if (!integrationPath) {
            res.status(400).send('Missing integrationPath or state');
            return;
        }

        const integration = await core.getIntegration({path: integrationPath});


        const {credentials, redirectUri} = getOAuth2Configs(integration.name, {clientSecret: stateData.clientSecret, clientId: stateData.clientId})

        await core.handleOAuth2Callback({
            integration,
            queryParams: req.query as Record<string, string>,
            state: stateData,
            credentials,
            redirectUri,
            connection: {
                save: saveConnection,
                delete: deleteConnection,
                get: getConnection,
            },
        });

        res.send(`
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_SUCCESS' }, '*');
              window.close();
            } else {
              document.body.innerText = '✅ OAuth2 connection successful. You can close this tab.';
            }
          </script>
        `);
    } catch (err: any) {
        console.error('[OAuth2 Callback Error]', err);
        res.status(500).send(`OAuth2 error: ${err.message}`);
    }
});

// Enable Trigger
app.post('/trigger/enable', async (req, res) => {
    const {integrationPath, triggerName, connectionId, propsValue} = req.body;

    if (!integrationPath || !triggerName) {
        res.status(400).json({error: 'Missing integrationPath or triggerName'});
        return;
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});

        await core.onTriggerEnabled(await buildRunStepParams({
            propsValue,
            integration: {path: integrationPath},
            type: 'trigger',
            name: triggerName,
            mode: 'run',
            connectionId,
        }));
        await setTriggerState({
            integration: integration.name,
            trigger: triggerName,
            connectionId,
            propsValue: {},
            enabled: true,
            metadata: {}, // optionally capture metadata from integration.onEnabled
        });

        res.json({success: true});
    } catch (err: any) {
        console.error('[Trigger Enable Error]', err);
        res.status(500).json({error: err.message});
    }
});

// Disable Trigger
app.post('/trigger/disable', async (req, res) => {
    const {integrationPath, triggerName, connectionId, propsValue} = req.body;

    if (!integrationPath || !triggerName) {
        res.status(400).json({error: 'Missing integrationPath or triggerName'});
        return;
    }

    try {
        const integration = await core.getIntegration({path: integrationPath});

        await core.onTriggerDisabled(await buildRunStepParams({
            propsValue,
            integration: {path: integrationPath},
            type: 'trigger',
            name: triggerName,
            mode: 'run',
            connectionId,
        }));
        await setTriggerState({
            integration: integration.name,
            trigger: triggerName,
            connectionId,
            propsValue: {},
            enabled: false,
            metadata: {}, // optionally capture metadata from integration.onEnabled
        });

        res.json({success: true});
    } catch (err: any) {
        console.error('[Trigger Disable Error]', err);
        res.status(500).json({error: err.message});
    }
});

app.get('/trigger/state', async (req, res) => {
    const {integrationPath, triggerName, connectionId, propsValue} = req.query;

    if (!integrationPath || !triggerName || !propsValue) {
        res.status(400).json({error: 'Missing required params'});
        return;
    }

    try {
        const integration = await core.getIntegration({path: integrationPath.toString()});

        const state = await getTriggerState({
            integration: integration.name,
            trigger: triggerName.toString(),
            connectionId: connectionId?.toString(),
            propsValue: {},
        });

        res.json(state || {enabled: false, metadata: {}});
    } catch (err: any) {
        res.status(500).json({error: err.message});
    }
});

app.post('/trigger/reset-state', async (req, res) => {
    const {integrationPath, triggerName} = req.body;

    if (!integrationPath || !triggerName) {
        res.status(400).json({error: 'Missing integrationPath or triggerName'});
        return;
    }

    try {
        // Optional: validate integration and trigger exist
        const integration = await core.getIntegration({path: integrationPath});
        const trigger = integration.triggers?.[triggerName];
        if (!trigger) {
            res.status(404).json({error: 'Trigger not found'});
            return
        }

        const store = storeAPI(integration.name)
        // Clear instance + workflow scoped data
        await store.delete('workflow');
        // await store.delete('instance');

        res.json({success: true});
    } catch (err: any) {
        console.error('[Reset Trigger State Error]', err);
        res.status(500).json({error: err.message});
    }
});

app.post('/webhooks/:integrationName/:triggerName', async (req, res) => {
    const {integrationName, triggerName} = req.params;
    const {connectionId} = req.query;

    const integrationPath = path.join(integrationsPath, integrationName, 'index.ts'); // or .js depending
    const integration = await core.getIntegration({path: integrationPath});

    const trigger = integration.triggers?.[triggerName];
    if (!trigger) {
        res.status(404).send('Trigger not found');
        return;
    }

    const runParams = await buildRunStepParams({
        propsValue: {},
        integration: {path: integrationPath},
        type: 'trigger',
        name: triggerName,
        mode: 'run',
        connectionId: connectionId?.toString(),
        payload: req.body, // 🔥 Webhook payload
    })
    try {
        const result = await core.runStep(runParams);

        res.status(200).json({success: true, result});
    } catch (err: any) {
        console.error('[Webhook Trigger Error]', err);
        res.status(500).json({error: err.message});
    }
});


const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🧪 Integration testing API running at http://localhost:${PORT}`);
});

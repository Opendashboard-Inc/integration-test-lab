import type {DropdownProperty, IntegrationContext, IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {IntegrationParams} from '@opendashboard-inc/integration-core';
import {loadIntegration} from './IntegrationLoader';
import {ConnectionAPI, CoreApi, GetIntegrationEntryPath, IntegrationCredentials, RunStepParams} from './types';
import {runIntegrationStep} from "./StepRunner";
import {createOAuth2Helper, decodeState, OAuth2AuthInfo, OAuth2Configs, OAuth2Credentials} from "./oauth2";


interface CoreAPIConfig {
    getIntegrationEntryPath: GetIntegrationEntryPath;
    getOAuth2Configs: (integration: string) => Promise<OAuth2Configs>;
}


interface RefreshOAuth2IfNeededParams {
    integration: IntegrationDefinition;
    connection?: IntegrationCredentials | null;
    connectionAPI: ConnectionAPI;
}

export const createCoreApi = (config: CoreAPIConfig): CoreApi => {
    const {getIntegrationEntryPath, getOAuth2Configs} = config;

    const refreshOAuth2IfNeeded = async (params: RefreshOAuth2IfNeededParams) => {
        const {integration, connection, connectionAPI} = params;

        if (!(integration.auth && integration.auth.type === 'oauth2' && connection && connection.credentials)) { return; }

        const currCredentials = connection.credentials as unknown as OAuth2AuthInfo;
        const {credentials: oauth2Credentials, redirectUri: oauth2RedirectUri} = await getOAuth2Configs(integration.name);
        const connectionCredentials: OAuth2Credentials = {
            clientId: currCredentials.clientId || oauth2Credentials.clientId,
            clientSecret: currCredentials.clientSecret || oauth2Credentials.clientSecret,
        }
        const helper = createOAuth2Helper({
            auth: integration.auth,
            credentials: connectionCredentials,
            redirectUri: oauth2RedirectUri
        });
        const tokenNeedsRefresh = helper.shouldRefresh(currCredentials);
        if (!tokenNeedsRefresh) { return; }
        const {access_token, expires_in, refresh_token} = await helper.refreshAccessToken(currCredentials);
        const tokens: OAuth2AuthInfo = {
            ...currCredentials,
            access_token,
            expires_in,
            refresh_token,
        }
        await connectionAPI.save({
            integration: integration.name,
            credentials: tokens as unknown as Record<string, string>,
            name: connection.name,
            id: connection.id,
        });
        connection.credentials = tokens as unknown as Record<string, string>;
    }
    return {
        refreshOAuth2IfNeeded,
        getIntegration: async (params: IntegrationParams, convertPathToURL = false): Promise<IntegrationDefinition> => {
            const path = await getIntegrationEntryPath(params);
            const integration = await loadIntegration(path, convertPathToURL);
            if (!integration || !integration.displayName) {
                throw new Error('Invalid integration definition');
            }
            return integration;
        },
        runStep: async <TOutput>(params: RunStepParams<TOutput>): Promise<TOutput | TOutput[]> => {
            const path = await getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const {connection: connectionAPI} = params

            const step =
                params.type === 'action'
                ? integration.actions?.[params.name]
                : integration.triggers?.[params.name];

            if (!step) {
                throw new Error(`Step not found: ${params.name}`);
            }

            const {connectionId} = params
            const connection = integration.auth && connectionId ? (await connectionAPI.get(integration.name, connectionId)) : null;

            await refreshOAuth2IfNeeded({integration, connection, connectionAPI})

            const credentials = connection?.credentials || {};
            const context: IntegrationContext = {
                propsValue: params.propsValue,
                auth: credentials,
                payload: params.payload,
                log: params.log,
                store: params.store,
                files: params.files,
                webhookUrl: params.webhookUrl
            }

            return await runIntegrationStep({
                step,
                type: params.type,
                mode: params.mode,
                context: context,
            });
        },
        resolveDropdownOptions: async (params) => {
            const path = await getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const {connection: connectionAPI, connectionId, key} = params

            const step = params.type === 'action'
                         ? integration.actions?.[params.name]
                         : integration.triggers?.[params.name];

            if (!step) {
                throw new Error(`Step not found: ${params.name}`);
            }
            const connection = integration.auth && connectionId ? (await connectionAPI.get(integration.name, connectionId)) : null;

            await refreshOAuth2IfNeeded({integration, connection, connectionAPI})

            const prop = step.props?.[key];
            if (!prop || prop.type !== 'DROPDOWN') {
                throw new Error(`Property '${key}' is not a dynamic dropdown`);
            }

            const dropdownProp = prop as DropdownProperty;
            const credentials = connection?.credentials || {};

            const context: IntegrationContext = {
                propsValue: params.propsValue,
                auth: credentials,
                payload: params.payload,
                log: params.log,
                store: params.store,
                files: params.files,
                webhookUrl: params.webhookUrl,
            }

            return await dropdownProp.options(context);
        },
        verifyAuth: async (params) => {
            const path = await getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const {credentials, saveConnection} = params

            const auth = integration.auth;

            if (!auth) return true;

            if ('verify' in auth && typeof auth.verify === 'function') {
                const isValid = await auth.verify(credentials);
                if (!isValid) {
                    return false;
                }
                let identity: string | undefined = typeof isValid === 'string' ? isValid : undefined;
                if (!identity && integration.auth?.identity && typeof integration.auth.identity === 'function') {
                    identity = await integration.auth.identity(credentials);
                    if (!identity) {
                        throw new Error('Identity could not be determined');
                    }
                }
                await saveConnection({integration: params.integration, credentials, identity, id: params.connectionId, name: params.name || integration.displayName});
                return identity || isValid;
            }

            throw new Error(`Auth type "${auth.type}" does not support verification`);
        },
        getIdentity: async (params) => {
            const path = await getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const {credentials, saveConnection} = params

            const auth = integration.auth;

            if (!auth) return null;
            let identity: string | undefined;
            if (integration.auth?.identity && typeof integration.auth.identity === 'function') {
                identity = await integration.auth.identity(credentials);
            }
            return identity
        },
        getOAuth2RedirectURL: ({integration, state, credentials, redirectUri}) => {
            if (integration.auth?.type !== 'oauth2') {
                throw new Error('Integration does not use OAuth2');
            }

            const helper = createOAuth2Helper({
                auth: integration.auth,
                credentials,
                redirectUri
            });

            return helper.getRedirectURL(state);
        },
        handleOAuth2Callback: async ({integration, queryParams, credentials, redirectUri, state, connection}) => {
            if (integration.auth?.type !== 'oauth2') {
                throw new Error('Integration does not use OAuth2');
            }

            const code = queryParams.code;
            if (!code) throw new Error('Missing code');

            const helper = createOAuth2Helper({
                auth: integration.auth,
                credentials,
                redirectUri,
            });

            const tokens: OAuth2AuthInfo = await helper.exchangeCode(code);

            // Decode state to determine if custom credentials were used
            const rawState = queryParams.state;

            try {
                const decodedState = decodeState(rawState);

                if (decodedState.clientId && decodedState.clientSecret) {
                    // Save clientId/clientSecret with tokens if provided by user
                    tokens.clientId = decodedState.clientId;
                    tokens.clientSecret = decodedState.clientSecret;
                }
            } catch (e) {
                console.warn('Failed to decode or parse state. Skipping custom credential persistence.');
            }
            let identity: string | undefined;
            if (integration.auth?.identity && typeof integration.auth.identity === 'function') {
                identity = await integration.auth.identity(tokens as unknown as Record<string, string>);
            }

            await connection.save({
                integration: integration.name,
                identity,
                credentials: tokens as unknown as Record<string, string>,
                name: state.connectionName || integration.name,
            });
        },
        onTriggerDisabled: async (params) => {
            const path = await config.getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const trigger = integration.triggers?.[params.name];
            if (!trigger || typeof trigger.onDisabled !== 'function') {
                return;
            }

            const {connectionId, connection: connectionAPI} = params
            const connection = integration.auth && connectionId ? (await connectionAPI.get(integration.name, connectionId)) : null;

            await refreshOAuth2IfNeeded({integration, connection, connectionAPI})

            const credentials = connection?.credentials || {};

            const context: IntegrationContext = {
                propsValue: params.propsValue,
                auth: credentials,
                payload: params.payload,
                log: params.log,
                store: params.store,
                files: params.files,
                webhookUrl: params.webhookUrl,
            }
            await trigger.onDisabled(context);
        },
        onTriggerEnabled: async (params) => {
            const path = await config.getIntegrationEntryPath(params.integration);
            const integration = await loadIntegration(path);

            const trigger = integration.triggers?.[params.name];
            if (!trigger || typeof trigger.onEnabled !== 'function') {
                return;
            }

            const {connectionId, connection: connectionAPI} = params
            const connection = integration.auth && connectionId ? (await connectionAPI.get(integration.name, connectionId)) : null;

            await refreshOAuth2IfNeeded({integration, connection, connectionAPI})

            const credentials = connection?.credentials || {};

            const context: IntegrationContext = {
                propsValue: params.propsValue,
                auth: credentials,
                payload: params.payload,
                log: params.log,
                store: params.store,
                files: params.files,
                webhookUrl: params.webhookUrl
            }
            await trigger.onEnabled(context);
        },
    };
};

export * from "./types";
export * from "./env";
export * from "./oauth2";
export * from "./IntegrationLoader";

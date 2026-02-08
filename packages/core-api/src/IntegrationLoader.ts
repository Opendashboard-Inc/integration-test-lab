import type {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {pathToFileURL} from 'url';

export async function loadIntegration(path: string, convertPathToURL = false): Promise<IntegrationDefinition> {
    try {
        if (convertPathToURL) {
            const fileUrl = pathToFileURL(path).href;
            const module = await import(fileUrl);
            const integration = module?.default;

            if (!integration || typeof integration !== 'object' || !integration.name) {
                throw new Error(`Invalid integration module at path: ${path}`);
            }
            return integration;
        }
        const module = await import(path);
        const integration = module?.default;
        return integration
    } catch (err) {
        console.error('[IntegrationLoader] Failed to load integration:', err);
        throw new Error(`Failed to load integration at ${path}`);
    }
}

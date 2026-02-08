import {Action} from "../actions";
import {Trigger} from "../triggers";
import type {ServiceAuth} from '../auth';

export interface IntegrationDefinition {
    displayName: string;
    name: string; // used in URLs, storage keys, etc.
    icon?: string;
    description?: string;
    author?: string;
    auth?: ServiceAuth;
    actions?: Record<string, Action<any, any>>;
    triggers?: Record<string, Trigger<any, any>>;
}


export function createIntegration(def: IntegrationDefinition): IntegrationDefinition {
    return def;
}

export interface IntegrationParams {
    path?: string;
    name?: string;
    version?: string;
}

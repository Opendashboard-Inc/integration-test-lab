import {IntegrationContext, IntegrationStep, WebhookTriggerPayload} from "../context";

export type TriggerType = 'POLLING' | 'WEBHOOK';

export interface Trigger<TInput, TOutput> extends IntegrationStep<TInput, TOutput> {
    type: TriggerType;
    onEnabled?: (context: IntegrationContext<TInput>) => Promise<void>;
    onDisabled?: (context: IntegrationContext<TInput>) => Promise<void>;
    run: (context: IntegrationContext<TInput>) => Promise<TOutput[]>;
    test?: (context: IntegrationContext<TInput>) => Promise<TOutput[]>;
}


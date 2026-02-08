import {IntegrationContext, IntegrationStep} from "../context";

export interface Action<TInput, TOutput> extends IntegrationStep<TInput, TOutput> {
    intent: 'read' | 'create' | 'update' | 'delete';

    run: (context: IntegrationContext<TInput>) => Promise<TOutput>;
    test?: (context: IntegrationContext<TInput>) => Promise<TOutput>;
}


export function createAction<TInput, TOutput>(
    def: Action<TInput, TOutput>
): Action<TInput, TOutput> {
    return def;
}

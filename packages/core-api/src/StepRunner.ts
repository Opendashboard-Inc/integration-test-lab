import {Action, IntegrationContext, Trigger} from "@opendashboard-inc/integration-core";

type StepType = 'action' | 'trigger';

interface RunIntegrationStepParams<TOutput> {
    step: Action<any, TOutput> | Trigger<any, TOutput>;
    context: IntegrationContext;
    type: StepType;
    mode?: 'run' | 'test';
}

export async function runIntegrationStep<TOutput>({
                                                      step,
                                                      context,
                                                      type,
                                                      mode = 'run',
                                                  }: RunIntegrationStepParams<TOutput>): Promise<TOutput | TOutput[]> {


    if (type === 'trigger') {
        const trigger = step as Trigger<any, TOutput>;

        if (mode === 'test' && trigger.test && typeof trigger.test === 'function') {
            return await trigger.test(context);
        }
        return await trigger.run(context);
    }

    const action = step as Action<any, TOutput>;

    if (mode === 'test' && action.test && typeof action.test === 'function') {
        return await action.test(context);
    }

    return await action.run(context);
}

import {useState} from 'react';
import {IntegrationTester} from './IntegrationTester';
import type {Action, IntegrationDefinition, Trigger} from '@opendashboard-inc/integration-core';

interface Props {
    type: 'trigger' | 'action';
    steps: Record<string, Action<any, any> | Trigger<any, any>>;
    integrationPath: string;
    integration: IntegrationDefinition;
    mode: 'run' | 'test';
}

export function StepTab({type, steps, integrationPath, integration, mode}: Props) {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <div>
            <ul style={{marginBottom: 24}}>
                {Object.entries(steps).map(([name, step]) => (
                    <li key={name}>
                        <button className="action-button" onClick={() => setSelected(name)}>
                            {step.displayName || name}
                        </button>
                    </li>
                ))}
            </ul>

            {selected && steps[selected] && (
                <IntegrationTester
                    key={selected}
                    mode={mode}
                    integrationPath={integrationPath}
                    stepName={selected}
                    stepType={type}
                    definition={steps[selected].props || {}}
                    integration={integration}
                    sampleData={steps[selected].sampleData}
                />
            )}
        </div>
    );
}

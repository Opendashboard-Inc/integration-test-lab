import {useEffect, useState} from 'react';
import {AnyProperty, IntegrationDefinition, integrationFetch} from '@opendashboard-inc/integration-core';
import {FieldList, FieldRendererProvider, useFieldRendererContext} from "@opendashboard-inc/integration-core-ui";
import {TriggerStateToggle} from "./TriggerStateToggle";

interface SavedConnection {
    id: string;
    name: string;
    credentials: Record<string, string>;
}

interface IntegrationTesterProps {
    integrationPath: string;
    stepType: 'action' | 'trigger';
    mode: 'run' | 'test';
    stepName: string;
    definition: Record<string, AnyProperty>;
    integration: IntegrationDefinition;
    sampleData?: any;
}

export function IntegrationTester({
                                      integrationPath,
                                      stepType,
                                      stepName,
                                      definition,
                                      integration,
                                      mode,
                                      sampleData
                                  }: IntegrationTesterProps) {
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [connections, setConnections] = useState<SavedConnection[]>([]);
    const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');
    const queryParamKey = stepType === 'action' ? 'action' : 'trigger';

    const requiresAuth = !!integration.auth;

    useEffect(() => {
        fetchConnections();
    }, []);

    const fetchConnections = async () => {
        try {
            const res = await fetch(
                `http://localhost:3001/connections?integrationPath=${encodeURIComponent(integrationPath)}`
            );
            if (!res.ok) return;
            const data = await res.json();
            setConnections(data);
            if (data.length > 0) {
                setSelectedConnectionId(data[0].id);
            }
        } catch (err) {
            console.error('Failed to fetch connections:', err);
        }
    };

    const runTest = async (values: Record<string, any>) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch(`http://localhost:3001/test/${stepType}`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    integrationPath,
                    [`${stepType}Name`]: stepName,
                    propsValue: values,
                    connectionId: selectedConnectionId || undefined,
                    mode
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Something went wrong');
            } else {
                setResult(data.result);
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{marginTop: 24}}>
            <h4 style={{marginBottom: 16}}>
                Test {stepType === 'action' ? 'Action' : 'Trigger'}: <code>{stepName}</code>
            </h4>

            {requiresAuth && (
                <div style={{marginBottom: 16}}>
                    <label>Select Connection: </label>
                    <select
                        value={selectedConnectionId}
                        onChange={(e) => setSelectedConnectionId(e.target.value)}>
                        {connections.map((conn) => (
                            <option key={conn.id} value={conn.id}>
                                {conn.name} (ID: {conn.id})
                            </option>
                        ))}
                    </select>
                    {connections.length === 0 && (
                        <div style={{color: 'red', marginTop: 8}}>
                            No saved connections. Please create one in the "Connections" tab.
                        </div>
                    )}
                </div>
            )}

            <FieldRendererProvider
                definition={definition}
                requiresAuth={requiresAuth}
                selectedConnectionId={selectedConnectionId}
                getOptions={async (key, ctx) => {
                    if (requiresAuth && !ctx.connectionId) {
                        return []
                    }
                    const res = await integrationFetch(
                        `http://localhost:3001/integration/options?` +
                        new URLSearchParams({
                            path: integrationPath,
                            key,
                            [queryParamKey]: stepName,
                            propsValue: JSON.stringify(ctx.values),
                            connectionId: ctx.connectionId || '',
                        })
                    );
                    const data = await res.json();
                    const options = data || [];
                    console.log("Fetched options:", {key, options});
                    return options;
                }}
            >

                <div style={{display: 'flex', gap: '10px', alignItems: 'start', marginBottom: 12}}>
                    {stepType === 'trigger' && <TriggerStateToggle
                        key={stepName}
                        triggerName={stepName}
                        integration={integration}
                        integrationPath={integrationPath}
                        connectionId={selectedConnectionId}
                    />}
                    <div>
                        <button
                            className="button error"
                            style={{marginTop: 0}}
                            onClick={async () => {
                                const res = await fetch('http://localhost:3001/trigger/reset-state', {
                                    method: 'POST',
                                    headers: {'Content-Type': 'application/json'},
                                    body: JSON.stringify({
                                        integrationPath,
                                        triggerName: stepName,
                                    }),
                                });

                                const data = await res.json();
                                if (data.success) alert('✅ State reset');
                                else alert(`❌ Failed to reset: ${data.error}`);
                            }}>
                            Reset State
                        </button>
                        <br/>
                    </div>
                </div>


                <InnerForm
                    onSubmit={runTest}
                    sampleData={sampleData}
                    loadSampleData={() => {
                        if (sampleData) {
                            setError(null)
                            setResult(sampleData)
                        }
                    }}
                    disabled={
                        loading ||
                        (requiresAuth && !selectedConnectionId)
                    }
                />
            </FieldRendererProvider>

            {error && <div className="error" style={{marginTop: 12}}>{error}</div>}
            {result && (
                <pre
                    style={{
                        background: '#f3f4f6',
                        marginTop: 20,
                        padding: 12,
                        borderRadius: 6,
                        textOverflow: 'ellipsis',
                        whiteSpace: "normal"
                    }}
                >
                    {JSON.stringify(result, null, 2)}
                </pre>
            )}
        </div>
    );
}

function InnerForm({
                       onSubmit,
                       disabled,
                       sampleData,
                       loadSampleData
                   }: {
    onSubmit: (values: Record<string, any>) => void;
    disabled: boolean;
    sampleData?: any;
    loadSampleData?: () => void;
}) {
    const {values, isRequiredFilled} = useFieldRendererContext();

    return (
        <>
            <FieldList/>
            <div style={{marginTop: 16, display: 'flex', gap: 8}}>
                <button
                    className="button"
                    onClick={() => onSubmit(values)}
                    disabled={!isRequiredFilled || disabled}>
                    Run Test
                </button>
                {sampleData && <button
                    className="button"
                    onClick={loadSampleData}>
                    Load Sample Data
                </button>}
            </div>

        </>
    );
}

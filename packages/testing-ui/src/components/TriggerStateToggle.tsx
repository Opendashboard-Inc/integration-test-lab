import {useEffect, useState} from 'react';
import type {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {useFieldRendererContext} from "@opendashboard-inc/integration-core-ui";

interface Props {
    triggerName: string;
    integration: IntegrationDefinition;
    integrationPath: string;
    connectionId: string;
}

export function TriggerStateToggle({triggerName, integration, integrationPath, connectionId}: Props) {
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [metadata, setMetadata] = useState<Record<string, any> | null>(null);

    const {values} = useFieldRendererContext()

    const propsValue = values

    const requiresAuth = !!integration.auth;


    const fetchState = async () => {
        const res = await fetch(`http://localhost:3001/trigger/state?` + new URLSearchParams({
            integrationPath,
            triggerName,
            connectionId,
            propsValue: JSON.stringify(propsValue),
        }));
        const data = await res.json();
        setEnabled(data.enabled || false);
        setMetadata(data.metadata || null);
    };

    const toggle = async () => {
        setLoading(true);
        try {
            await fetch(`http://localhost:3001/trigger/${enabled ? 'disable' : 'enable'}`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    integrationPath,
                    triggerName,
                    connectionId,
                    propsValue,
                }),
            });
            await fetchState();
        } catch (err) {
            console.error('Failed to toggle trigger state', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchState();
    }, [connectionId]);

    return (
        <div style={{marginBottom: 12}}>
            <button
                className="button"
                onClick={toggle}
                disabled={loading || (requiresAuth && !connectionId)}
                style={{backgroundColor: enabled ? '#dc2626' : '#10b981', color: '#fff'}}>
                {loading ? 'Please wait...' : enabled ? 'Disable Trigger' : 'Enable Trigger'}
            </button>

            {!connectionId && requiresAuth && (
                <div style={{color: 'red', marginTop: 8, fontSize: 12}}>
                    No connection selected. Please select one from the dropdown or create one in the "Connections" tab.
                </div>
            )}
            {metadata && (
                <div style={{fontSize: 12, marginTop: 4, color: '#666'}}>
                    <strong>Metadata:</strong> {JSON.stringify(metadata)}
                </div>
            )}
        </div>
    );
}

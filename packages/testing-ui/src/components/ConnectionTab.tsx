import {useEffect, useState} from 'react';
import type {IntegrationDefinition} from '@opendashboard-inc/integration-core';
import {OAuth2Connector} from "./OAuth2Connector";

interface Props {
    integrationPath: string;
    integration: IntegrationDefinition;
}

interface SavedConnection {
    id: string;
    name: string;
    credentials: Record<string, string>;
}

export function ConnectionTab({integration, integrationPath}: Props) {
    const {auth, displayName: integrationName} = integration;
    const [connections, setConnections] = useState<SavedConnection[]>([]);
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newValues, setNewValues] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [error, setError] = useState<string | null>(null);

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
        } catch (err) {
            console.error('Failed to fetch connections', err);
        }
    };

    const handleEditChange = (index: number, key: string, value: string) => {
        setConnections((prev) =>
            prev.map((conn, i) =>
                i === index ? {...conn, credentials: {...conn.credentials, [key]: value}} : conn
            )
        );
    };

    const handleNameChange = (index: number, value: string) => {
        setConnections((prev) =>
            prev.map((conn, i) => (i === index ? {...conn, name: value} : conn))
        );
    };

    const handleSave = async (conn: SavedConnection) => {
        try {
            await fetch('http://localhost:3001/connections/verify', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    integrationPath,
                    id: conn.id,
                    name: conn.name,
                    credentials: conn.credentials,
                }),
            });
            await fetchConnections();
        } catch (err) {
            console.error('Failed to save connection', err);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await fetch(`http://localhost:3001/connections`, {
                method: 'DELETE',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({integrationPath, id}),
            });
            await fetchConnections();
        } catch (err) {
            console.error('Failed to delete connection', err);
        }
    };

    const handleNewChange = (key: string, value: string) => {
        setNewValues((prev) => ({...prev, [key]: value}));
    };

    const handleCreate = async () => {
        if (!newName) {
            setError('Please provide a name for the connection');
            return;
        }
        setStatus('loading');
        setError(null);
        try {
            const res = await fetch('http://localhost:3001/connections/verify', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    integrationPath,
                    name: newName,
                    credentials: newValues,
                }),
            });
            if (!res.ok) {
                const data = await res.json();
                setStatus('error');
                setError(data.error || 'Failed to save connection');
                return;
            }
            setStatus('success');
            setNewName('');
            setNewValues({});
            setCreating(false);
            await fetchConnections();
        } catch (err: any) {
            setStatus('error');
            setError(err.message || 'Internal error');
        }
    };

    if (!auth) {
        return <div>This integration requires no authentication.</div>;
    }

    return (
        <div style={{paddingTop: 24, maxWidth: 600}}>
            <h4>Saved Connections for {integrationName}</h4>
            {connections.length === 0 && <div>No connections saved yet.</div>}
            {connections.map((conn, index) => (
                <div
                    key={conn.id}
                    style={{
                        border: '1px solid #ccc',
                        padding: 12,
                        marginBottom: 16,
                        borderRadius: 4,
                    }}
                >
                    <div>
                        <strong>ID:</strong> <code>{conn.id}</code>
                    </div>
                    <div style={{marginTop: 8}}>
                        <label>Name</label>
                        <input
                            className="input"
                            value={conn.name}
                            onChange={(e) => handleNameChange(index, e.target.value)}
                            placeholder="Connection Name"
                        />
                    </div>
                    {Object.entries(auth.fields || {}).map(([key, field]) => (
                        <div key={key} style={{marginTop: 8}}>
                            <label>{field.label}</label>
                            <input
                                type={field.type === 'password' ? 'password' : 'text'}
                                className="input"
                                value={conn.credentials[key] || ''}
                                onChange={(e) => handleEditChange(index, key, e.target.value)}
                                placeholder={field.description}
                            />
                        </div>
                    ))}
                    <div style={{marginTop: 8}}>
                        <button
                            className="button"
                            onClick={() => handleSave(conn)}
                            style={{marginRight: 8}}
                        >
                            Save
                        </button>
                        <button className="button error" onClick={() => handleDelete(conn.id)}>
                            Delete
                        </button>
                    </div>
                </div>
            ))}
            {!creating && (
                <button className="button" onClick={() => setCreating(true)}>
                    ➕ New Connection
                </button>
            )}
            {creating && (
                <div style={{marginTop: 24, border: '1px dashed #aaa', padding: 12}}>
                    <h5>Create New Connection</h5>

                    <div style={{marginBottom: 12}}>
                        <label>Connection Name</label>
                        <input
                            className="input"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="e.g. Production"
                        />
                    </div>

                    {/* 🔐 Render auth.fields if available */}
                    {auth.type !== 'oauth2' && Object.entries(auth.fields || {}).map(([key, field]) => (
                        <div key={key} style={{marginBottom: 8}}>
                            <label>{field.label}</label>
                            <input
                                type={field.type === 'password' ? 'password' : 'text'}
                                className="input"
                                value={newValues[key] || ''}
                                onChange={(e) => handleNewChange(key, e.target.value)}
                                placeholder={field.description}
                            />
                        </div>
                    ))}

                    {/* 🧪 Render the OAuth2 connector instead of manual fields */}
                    {auth.type === 'oauth2' && (
                        <OAuth2Connector
                            integrationPath={integrationPath}
                            onSuccess={async () => {
                                setCreating(false);
                                await fetchConnections();
                            }}
                        />
                    )}

                    {/* 🖱️ Action buttons only show for non-OAuth2 types */}
                    {auth.type !== 'oauth2' && (
                        <>
                            <button
                                className="button"
                                onClick={handleCreate}
                                disabled={status === 'loading'}
                                style={{marginRight: 8}}
                            >
                                {status === 'loading' ? 'Saving...' : 'Save Connection'}
                            </button>
                            <button className="button" onClick={() => setCreating(false)}>
                                Cancel
                            </button>
                            {status === 'success' && (
                                <div style={{marginTop: 8, color: 'green'}}>✅ Connection saved!</div>
                            )}
                            {(status === 'error' || error) && (
                                <div style={{marginTop: 8, color: 'red'}}>{error}</div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

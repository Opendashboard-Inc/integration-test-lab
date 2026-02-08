import {useEffect, useState} from 'react';
import './App.css';
import {StepTab} from './components/StepTab';
import {ConnectionTab} from './components/ConnectionTab';
import {IntegrationDefinition} from '@opendashboard-inc/integration-core';

export type Tab = 'connections' | 'triggers' | 'actions';
export type Mode = 'test' | 'run';

const LOCAL_STORAGE_KEY = 'opendashboard.integrationsPath';
const DEFAULT_PATH = import.meta.env.VITE_OPENDASHBOARD_INTEGRATIONS_PATH || '../../integration';

export default function App() {
    const [integrationsPath, setIntegrationsPath] = useState(() => {
        return localStorage.getItem(LOCAL_STORAGE_KEY) || DEFAULT_PATH;
    });

    const [integrationList, setIntegrationList] = useState<{ name: string; path: string }[]>([]);
    const [integrationPath, setIntegrationPath] = useState('');
    const [integration, setIntegration] = useState<IntegrationDefinition | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('connections');
    const [mode, setMode] = useState<Mode>('test');
    const [error, setError] = useState<string | null>(null);
    const [loadingList, setLoadingList] = useState(false);

    useEffect(() => {
        fetchIntegrations().then();
    }, []);

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY, integrationsPath);
    }, [integrationsPath]);

    const fetchIntegrations = async () => {
        if (!integrationsPath) return;
        setLoadingList(true);
        setError(null);
        try {
            const res = await fetch(`http://localhost:3001/integrations/list?path=${encodeURIComponent(integrationsPath)}`);
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to list integrations');
                setIntegrationList([]);
            } else {
                setIntegrationList(data.integrations || []);
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
            setIntegrationList([]);
        } finally {
            setLoadingList(false);
        }
    };

    const loadIntegration = async (path: string) => {
        setIntegrationPath(path);
        setError(null);

        try {
            const res = await fetch('http://localhost:3001/integration/metadata', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({integrationPath: path}),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to load integration');
                return;
            }

            setIntegration(data.integration);
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        }
    };

    const goBack = () => {
        setIntegration(null);
        setIntegrationPath('');
        setError(null);
    };

    const resetPath = () => {
        setIntegrationsPath(DEFAULT_PATH);
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        setIntegrationList([]);
        fetchIntegrations();
    };

    return (
        <div className="container">
            <div className="header">
                <h1>🧪 Opendashboard Integration Tester</h1>
                <p>Quickly load, test, and validate your integrations.</p>
            </div>

            <div className="main">
                {!integration && (
                    <>
                        <div className="form-field" style={{marginBottom: 24}}>
                            <label>Integrations Path</label>
                            <input
                                className="input"
                                value={integrationsPath}
                                onChange={(e) => setIntegrationsPath(e.target.value)}
                                placeholder="../../integration"
                            />
                            <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                                <button className="button" onClick={fetchIntegrations}>
                                    🔄 Refresh
                                </button>
                                <button className="button" onClick={resetPath}>
                                    Reset to Default
                                </button>
                            </div>
                        </div>

                        <div>
                            <h3>Available Integrations</h3>
                            {loadingList && <p>Loading integrations...</p>}
                            {integrationList.length === 0 && !loadingList && <p>No integrations found.</p>}
                            <ul style={{paddingLeft: 16}}>
                                {integrationList.map((intg) => (
                                    <li key={intg.path} style={{marginBottom: 8}}>
                                        <button className="button" onClick={() => loadIntegration(intg.path)}>
                                            {intg.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </>
                )}

                {integration && (
                    <div style={{maxWidth: 1080, margin: '0 auto'}}>
                        <button onClick={goBack} style={{marginBottom: 12}}>
                            ← Back to List
                        </button>

                        <h2>{integration.displayName}</h2>
                        <p>{integration.description}</p>

                        {/* ✅ Mode toggle */}
                        <div style={{ margin: '12px 0' }}>
                            <label style={{ marginRight: 8 }}>Mode:</label>
                            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                                <option value="test">Test</option>
                                <option value="run">Run</option>
                            </select>
                        </div>

                        <div className="tabs">
                            <button
                                className={activeTab === 'connections' ? 'tab active' : 'tab'}
                                onClick={() => setActiveTab('connections')}
                            >
                                Connections
                            </button>
                            <button
                                className={activeTab === 'triggers' ? 'tab active' : 'tab'}
                                onClick={() => setActiveTab('triggers')}
                            >
                                Triggers
                            </button>
                            <button
                                className={activeTab === 'actions' ? 'tab active' : 'tab'}
                                onClick={() => setActiveTab('actions')}
                            >
                                Actions
                            </button>
                        </div>

                        <div className="tab-content">
                            {activeTab === 'connections' && (
                                <ConnectionTab
                                    integration={integration}
                                    integrationPath={integrationPath}
                                />
                            )}
                            {activeTab === 'triggers' && (
                                <StepTab
                                    type="trigger"
                                    steps={integration.triggers || {}}
                                    integrationPath={integrationPath}
                                    integration={integration}
                                    mode={mode}
                                />
                            )}
                            {activeTab === 'actions' && (
                                <StepTab
                                    type="action"
                                    steps={integration.actions || {}}
                                    integrationPath={integrationPath}
                                    integration={integration}
                                    mode={mode}
                                />
                            )}
                        </div>
                    </div>
                )}

                {error && <div className="error">{error}</div>}
            </div>
        </div>
    );
}

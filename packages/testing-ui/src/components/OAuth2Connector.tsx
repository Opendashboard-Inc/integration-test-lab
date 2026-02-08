import { useEffect, useState } from 'react';

interface Props {
    integrationPath: string;
    onSuccess?: () => void; // ✅ add this
}

export function OAuth2Connector({ integrationPath, onSuccess }: Props) {
    const [useCustom, setUseCustom] = useState(false);
    const [clientId, setClientId] = useState('');
    const [clientSecret, setClientSecret] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === 'OAUTH_SUCCESS') {
                onSuccess?.();
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [onSuccess]);

    const handleConnect = async () => {
        setLoading(true);
        setError(null);

        try {
            const stateObj = useCustom
                             ? {
                    useCustom: true,
                    clientId,
                    clientSecret,
                    name: 'Custom Connection',
                }
                             : {
                    useCustom: false,
                    name: 'Default Connection',
                };

            const encodedState = btoa(JSON.stringify(stateObj));

            const res = await fetch(
                `http://localhost:3001/auth/oauth2/redirect?` +
                new URLSearchParams({
                    integrationPath,
                    state: encodedState,
                })
            );

            const data = await res.json();

            if (!res.ok || !data.url) {
                throw new Error(data.error || 'Failed to initiate OAuth2');
            }

            window.open(data.url, '_blank', 'width=600,height=700');
        } catch (err: any) {
            setError(err.message || 'Unexpected error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 12, border: '1px solid #ccc', borderRadius: 4 }}>
            <label>
                <input
                    type="checkbox"
                    checked={useCustom}
                    onChange={(e) => setUseCustom(e.target.checked)}
                />
                Use custom credentials
            </label>

            {useCustom && (
                <>
                    <div style={{ marginTop: 8 }}>
                        <label>Client ID</label>
                        <input
                            className="input"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            placeholder="Client ID"
                        />
                    </div>
                    <div style={{ marginTop: 8 }}>
                        <label>Client Secret</label>
                        <input
                            className="input"
                            value={clientSecret}
                            onChange={(e) => setClientSecret(e.target.value)}
                            placeholder="Client Secret"
                            type="password"
                        />
                    </div>
                </>
            )}

            <button
                className="button"
                onClick={handleConnect}
                disabled={loading || (useCustom && (!clientId || !clientSecret))}
                style={{ marginTop: 12 }}
            >
                {loading ? 'Connecting...' : 'Connect'}
            </button>

            {error && <div className="error" style={{ marginTop: 8 }}>{error}</div>}
        </div>
    );
}

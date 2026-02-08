// integration-core/src/errors.ts
export type IntegrationErrorType = 'infra' | 'auth' | 'validation' | 'unknown';

export class IntegrationError extends Error {
    public readonly type: IntegrationErrorType;
    public readonly retryable: boolean;
    public readonly status?: number;
    public readonly exception?: unknown;
    public readonly data?: unknown;

    constructor(message: string, options: {
        type?: IntegrationErrorType;
        status?: number;
        exception?: unknown;
        data?: unknown;
    } = {}) {
        super(message);
        this.name = 'IntegrationError';
        this.type = options.type ?? 'unknown';
        this.status = options.status;
        this.exception = options.exception;
        this.data = options.data;
        this.retryable = this.type === 'infra';
    }
}

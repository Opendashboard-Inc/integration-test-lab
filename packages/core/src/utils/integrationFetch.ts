// integration-core/src/utils/index.ts
import {IntegrationError} from '../errors';

export type IntegrationFetchOptions = RequestInit & {
    errorMessages?: Record<number | string, string>;
    errorCodeMessages?: Record<string, string>;
    extractErrorCode?: (body: any) => string | undefined;
};

function resolveStatusMessage(
    status: number,
    fallback: string,
    overrides?: Record<number | string, string>
): string {
    if (!overrides) return fallback;
    if (overrides[status]) return overrides[status];
    const series = Math.floor(status / 100) + 'xx';
    if (overrides[series]) return overrides[series];
    if (overrides['default']) return overrides['default'];
    return fallback;
}

/**
 * A drop-in replacement for `fetch` that adds automatic error handling
 * and structured error reporting via `IntegrationError`.
 *
 * ## Features:
 * - Throws `IntegrationError` on non-2xx HTTP responses or network failure
 * - Automatically categorizes errors into `infra`, `auth`, or `validation` types
 * - Supports status code–based error messaging (`401`, `4xx`, `default`, etc.)
 * - Supports response body error codes (e.g. `AUTH_EXPIRED`, `RATE_LIMITED`) via `extractErrorCode`
 * - Returns the raw `Response` object (like native `fetch`)
 *
 * ## Options:
 * @param url The request URL
 * @param options Request options (same as `fetch`), plus:
 *   - `errorMessages`: Record<number|string, string>
 *     Map of fallback messages by HTTP status. Supports:
 *       - exact codes: `401`, `404`
 *       - ranges: `'4xx'`, `'5xx'`
 *       - `'default'` fallback
 *   - `errorCodeMessages`: Record<string, string>
 *     Map of error codes from the response body to user-friendly messages.
 *   - `extractErrorCode`: (body: any) => string | undefined
 *     Function to extract a custom error code from the response body.
 *
 * ## Returns:
 *   - The raw `Response` object if the request succeeds (2xx status)
 *   - Throws `IntegrationError` on failure
 *     - `error.type`: 'infra' | 'auth' | 'validation' | 'unknown'
 *     - `error.status`: HTTP status code (or 0 for network errors)
 *     - `error.data`: Parsed JSON or plain text of the response (if available)
 *     - `error.retryable`: true for infra errors (e.g. 5xx), false otherwise
 *
 * ## Example:
 * ```ts
 * const response = await integrationFetch('https://api.example.com/data', {
 *   headers: { Authorization: `Bearer ${token}` },
 *   errorMessages: {
 *     401: 'Unauthorized – please login again.',
 *     '5xx': 'Service temporarily unavailable.',
 *     default: 'An unexpected error occurred.',
 *   },
 *   errorCodeMessages: {
 *     AUTH_EXPIRED: 'Your session has expired.',
 *     RATE_LIMITED: 'Too many requests. Please wait.',
 *   },
 *   extractErrorCode: (body) => body?.error?.code || body?.errorCode,
 * });
 *
 * const json = await response.json();
 * ```
 */
export async function integrationFetch(url: string, options: IntegrationFetchOptions = {}): Promise<Response> {
    const { errorMessages, errorCodeMessages, extractErrorCode, ...fetchOptions } = options;

    let res: Response;

    try {
        res = await fetch(url, fetchOptions);
    } catch (exception) {
        const message = resolveStatusMessage(0, 'Network error while contacting external service.', errorMessages);
        throw new IntegrationError(message, {
            type: 'infra',
            status: 0,
            exception,
        });
    }

    if (!res.ok) {
        const status = res.status || 0;

        let responseText: string | undefined;
        let responseJson: any;

        try {
            const clone = res.clone();
            responseText = await clone.text();
            try {
                responseJson = JSON.parse(responseText);
            } catch {
                responseJson = undefined; // leave responseText as fallback
            }
        } catch {
            responseText = undefined;
            responseJson = undefined;
        }

        const type: IntegrationError['type'] =
            status >= 500 || status === 0
            ? 'infra'
            : status === 401 || status === 403
              ? 'auth'
              : status >= 400
                ? 'validation'
                : 'unknown';

        // Try to extract error code from body
        const errorCode = extractErrorCode?.(responseJson);
        const rawMessage = responseJson?.error?.message || responseText || res.statusText;

        const message =
            (errorCode && errorCodeMessages?.[errorCode]) ||
            resolveStatusMessage(status, rawMessage, errorMessages);

        throw new IntegrationError(message, {
            type,
            status,
            data: responseJson ?? responseText ?? res.statusText,
        });
    }

    return res;
}


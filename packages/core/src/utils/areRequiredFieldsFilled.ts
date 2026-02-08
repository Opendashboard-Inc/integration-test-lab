import {AnyProperty} from "../properties";
import {evaluateVisibleIf} from "./visibleIf";

export function areRequiredFieldsFilled(
    definition: Record<string, AnyProperty>,
    input: Record<string, any>
): boolean {
    if (!definition) return false;

    return Object.entries(definition).every(([key, prop]) => {
        // Skip hidden fields
        if (!evaluateVisibleIf(prop.visibleIf, input)) return true;

        if (!prop.required) return true;

        const value = input[key];

        // special handling for file and dropdown
        if (prop.type === 'FILE') return !!value;
        if (prop.type === 'DROPDOWN' || prop.type === 'STATIC_DROPDOWN') {
            return Array.isArray(value) ? value.length > 0 : !!value;
        }

        return value !== undefined && value !== null && value !== '';
    });
}

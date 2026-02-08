
type ValueReference =
    | { field: string }
    | { value: any };

type CompareOperator = '===' | '!==' | '>' | '<' | '>=' | '<=';

interface CompareRule {
    compare: {
        left: ValueReference;
        operator: CompareOperator;
        right: ValueReference;
    };
}

type VisibleIfCondition =
    | CompareRule
    | {
    key: string;
    equals?: any;
    notEquals?: any;
    exists?: boolean;
}
    | { all: VisibleIfCondition[] }
    | { any: VisibleIfCondition[] }
    | { not: VisibleIfCondition };


export type WithVisibleIf = {
    visibleIf?: VisibleIfCondition;
};

export function evaluateVisibleIf(
    rule: VisibleIfCondition | undefined,
    values: Record<string, any>,
    contextKey?: string
): boolean {
    if (!rule) return true;

    if ('all' in rule) {
        return rule.all.every((r) => evaluateVisibleIf(r, values, contextKey));
    }

    if ('any' in rule) {
        return rule.any.some((r) => evaluateVisibleIf(r, values, contextKey));
    }

    if ('not' in rule) {
        return !evaluateVisibleIf(rule.not, values, contextKey);
    }

    if ('compare' in rule) {
        const { left, operator, right } = rule.compare;

        const resolve = (input: any): any => {
            if ('field' in input) {
                return getValueFromPath(values, input.field, contextKey);
            }
            return input.value;
        };

        const leftValue = resolve(left);
        const rightValue = resolve(right);

        switch (operator) {
            case '===': return leftValue === rightValue;
            case '!==': return leftValue !== rightValue;
            case '>': return leftValue > rightValue;
            case '<': return leftValue < rightValue;
            case '>=': return leftValue >= rightValue;
            case '<=': return leftValue <= rightValue;
            default: return false;
        }
    }

    // Legacy form
    const fieldPath = contextKey ? `${contextKey}.${rule.key}` : rule.key;
    const fieldValue = getValueFromPath(values, fieldPath);

    if (rule.equals !== undefined) return fieldValue === rule.equals;
    if (rule.notEquals !== undefined) return fieldValue !== rule.notEquals;
    if (rule.exists !== undefined) return rule.exists ? fieldValue !== undefined : fieldValue === undefined;

    return true;
}

// Utility function to safely get nested value using dot notation
function getValueFromPath(obj: any, path: string, prefix?: string): any {
    const fullPath = prefix ? `${prefix}.${path}` : path;
    return fullPath.split('.').reduce((acc, key) => acc?.[key], obj);
}


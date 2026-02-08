// import type { AnyProperty } from '@opendashboard-inc/integration-core';

// export const areRequiredFieldsFilled = (
//     definition: Record<string, AnyProperty> | null,
//     input: Record<string, unknown>
// ): boolean => {
//     if (!definition) return false;
//
//     return Object.entries(definition).every(([key, prop]) => {
//         if (!prop.required) return true;
//
//         const value = input[key];
//
//         // special handling for file and dropdown
//         if (prop.type === 'FILE') return !!value;
//         if (prop.type === 'DROPDOWN' || prop.type === 'STATIC_DROPDOWN') {
//             return Array.isArray(value) ? value.length > 0 : !!value;
//         }
//
//         return value !== undefined && value !== null && value !== '';
//     });
// };

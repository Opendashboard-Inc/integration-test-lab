import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import {AnyProperty, areRequiredFieldsFilled, DropdownOption} from '@opendashboard-inc/integration-core';

interface DropdownState {
    options: DropdownOption[];
    loading: boolean;
    error?: string;
}

interface FieldRendererContextValue {
    components?: Partial<Record<AnyProperty['type'], React.FC<any>>>;
    definition: Record<string, AnyProperty>;
    values: Record<string, any>;
    setValue: (key: string, value: any) => void;
    dropdownOptions: Record<string, DropdownState>;
    refreshOptions: (key: string) => void;
    isRequiredFilled: boolean;
}

const FieldRendererContext = createContext<FieldRendererContextValue | undefined>(undefined);

export function useFieldRendererContext(): FieldRendererContextValue {
    const ctx = useContext(FieldRendererContext);
    if (!ctx) throw new Error('useFieldRendererContext must be used within a FieldRendererProvider');
    return ctx;
}

interface FieldRendererProviderProps {
    children: React.ReactNode;
    definition: Record<string, AnyProperty>;
    initialValues?: Record<string, any>;
    onChange?: (values: Record<string, any>, isRequiredFilled: boolean) => void;
    components?: Partial<Record<AnyProperty['type'], React.FC<any>>>
    requiresAuth?: boolean;
    selectedConnectionId?: string;
    getOptions: (
        fieldKey: string,
        context: { values: Record<string, any>; connectionId?: string }
    ) => Promise<DropdownOption[]>;
}

export const FieldRendererProvider: React.FC<FieldRendererProviderProps> = ({
                                                                                children,
                                                                                definition,
                                                                                initialValues = {},
                                                                                onChange,
                                                                                components,
                                                                                getOptions,
                                                                                requiresAuth = false,
                                                                                selectedConnectionId,
                                                                            }) => {
    const mergedInitialValues: Record<string, any> = {
        ...Object.fromEntries(
            Object.entries(definition)
                .filter(([_, prop]) => prop.defaultValue !== undefined)
                .map(([key, prop]) => [key, prop.defaultValue])
        ),
        ...initialValues,
    };

    const [values, setValues] = useState<Record<string, any>>(mergedInitialValues);
    const [dropdownOptions, setDropdownOptions] = useState<Record<string, DropdownState>>({});
    const previousValues = useRef<Record<string, any>>(mergedInitialValues);

    const isRequiredFilled = areRequiredFieldsFilled(definition, values);
    const initialConnectionTriggered = useRef(false);


    const setValue = (key: string, value: any) => {
        setValues((prev) => {
            const updatedValues = {...prev, [key]: value};
            const isRequiredFilled = areRequiredFieldsFilled(definition, updatedValues);
            onChange?.(updatedValues, isRequiredFilled);
            return updatedValues;
        });
    };

    const refreshOptions = async (key: string) => {
        const prop = definition[key];
        if (!prop || prop.type !== 'DROPDOWN') return;

        // Block if auth is required but no connection is set
        if (requiresAuth && !selectedConnectionId) {
            setDropdownOptions((prev) => ({
                ...prev,
                [key]: {options: [], loading: false},
            }));
            return;
        }

        setDropdownOptions((prev) => ({
            ...prev,
            [key]: {options: [], loading: true},
        }));

        try {
            const options = await getOptions(key, {
                values,
                connectionId: selectedConnectionId,
            });

            setDropdownOptions((prev) => ({
                ...prev,
                [key]: {options, loading: false},
            }));
        } catch (err: any) {
            setDropdownOptions((prev) => ({
                ...prev,
                [key]: {
                    options: [],
                    loading: false,
                    error: err.message || 'Failed to load options',
                },
            }));
        }
    };

    useEffect(() => {
        for (const [key, prop] of Object.entries(definition)) {
            if (prop.type !== 'DROPDOWN') continue;

            const refreshers = prop.refreshers || [];
            const hasChanged = refreshers.some(
                (refKey) => values[refKey] !== previousValues.current[refKey]
            );

            if (!dropdownOptions[key] || hasChanged) {
                refreshOptions(key);
            }
        }

        previousValues.current = values;
    }, [values, definition]);

    // ⏳ Trigger initial dropdown refresh when selectedConnectionId first becomes available
    useEffect(() => {
        if (!requiresAuth || initialConnectionTriggered.current || !selectedConnectionId) return;

        for (const [key, prop] of Object.entries(definition)) {
            if (prop.type === 'DROPDOWN') {
                refreshOptions(key);
            }
        }

        initialConnectionTriggered.current = true;
    }, [selectedConnectionId, requiresAuth]);

    return (
        <FieldRendererContext.Provider
            value={{
                values,
                setValue,
                dropdownOptions,
                refreshOptions,
                isRequiredFilled,
                definition,
                components,
            }}
        >
            {children}
        </FieldRendererContext.Provider>
    );
};

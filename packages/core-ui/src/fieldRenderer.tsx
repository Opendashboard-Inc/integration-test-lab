import React from 'react';
import {AnyProperty, evaluateVisibleIf} from '@opendashboard-inc/integration-core';
import {useFieldRendererContext} from './fieldRendererProvider';
import CodeEditor from './components/CodeEditor';


export type FieldRendererComponentProps = {
    propKey: string;
    prop: AnyProperty;
    value: any;
    onChange: (value: any) => void;
    multiple?: boolean;
    options?: Array<{ label: string; value: string }>;
    loading?: boolean;
    error?: string;
};

type FieldRendererProps = {
    propKey: string;
    prop: AnyProperty;
    components?: Partial<Record<AnyProperty['type'], React.FC<FieldRendererComponentProps>>>;
};

export const FieldRenderer: React.FC<FieldRendererProps> = ({
                                                                propKey,
                                                                prop,
                                                                components,
                                                            }) => {
    const {values, setValue, dropdownOptions, refreshOptions} = useFieldRendererContext();

    const isVisible = evaluateVisibleIf(prop.visibleIf, values);
    if (!isVisible) return null;

    const value = values[propKey];
    const handle = (val: any) => setValue(propKey, val);

    const dropdownState = dropdownOptions[propKey];
    const CustomComponent = components?.[prop.type];

    if (CustomComponent) {
        return (
            <>
                <CustomComponent
                    propKey={propKey}
                    prop={prop}
                    value={value}
                    onChange={handle}
                    options={dropdownState?.options}
                    loading={dropdownState?.loading}
                    error={dropdownState?.error}
                />
            </>
        );
    }


    const renderDescription = () => prop.description && (
        <div className="helper-text" style={{fontSize: 12, color: '#6b7280'}}>
            {prop.description}
        </div>
    );

    return (
        <div className="form-field">
            <label>{prop.displayName} {prop.required && <span style={{color: "red"}}>*</span>}</label>

            {prop.type === 'SHORT_TEXT' && (
                <input
                    className="input"
                    type="text"
                    value={value || ''}
                    onChange={(e) => handle(e.target.value)}
                />
            )}

            {prop.type === 'LONG_TEXT' && (
                <textarea
                    className="input"
                    rows={4}
                    value={value || ''}
                    onChange={(e) => handle(e.target.value)}
                />
            )}

            {prop.type === 'STATIC_DROPDOWN' && (
                <select
                    className="input"
                    multiple={prop.multiple}
                    value={value || []}
                    onChange={(e) => {
                        if (prop.multiple) {
                            const val = Array.from(e.target.selectedOptions).map((o) => o.value);
                            handle(val);
                        } else {
                            handle(e.target.value);
                        }
                    }}
                >
                    <option disabled value="">
                        {prop.placeholder || 'Select...'}
                    </option>
                    {prop.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            )}

            {prop.type === 'DROPDOWN' && (
                <>
                    <select
                        className="input"
                        multiple={prop.multiple}
                        disabled={dropdownState?.loading}
                        value={value || []}
                        onChange={(e) => {
                            if (prop.multiple) {
                                const val = Array.from(e.target.selectedOptions).map((o) => o.value);
                                handle(val);
                            } else {
                                handle(e.target.value);
                            }
                        }}
                    >
                        <option disabled value="">
                            {prop.placeholder || 'Select...'}
                        </option>
                        {dropdownState?.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={() => refreshOptions(propKey)}
                        style={{fontSize: 12}}>
                        Retry
                    </button>
                </>
            )}

            {prop.type === 'SWITCH' && (
                <input
                    type="checkbox"
                    checked={!!value}
                    onChange={(e) => handle(e.target.checked)}
                />
            )}

            {prop.type === 'NUMBER' && (
                <input
                    className="input"
                    type="number"
                    value={value || ''}
                    onChange={(e) => handle(parseFloat(e.target.value))}
                />
            )}

            {prop.type === 'DATE' && (
                <input
                    className="input"
                    type="date"
                    value={value || ''}
                    onChange={(e) => handle(e.target.value)}
                />
            )}

            {prop.type === 'FILE' && (
                <input
                    className="input"
                    type="file"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handle(file.name);
                    }}
                />
            )}

            {prop.type === 'JSON' && (
                <textarea
                    style={{
                        padding: '6px 8px',
                        border: '1px solid #ccc',
                        borderRadius: 4,
                        width: '100%',
                    }}
                    placeholder="Enter JSON"
                    rows={6}
                    value={
                        typeof value === 'string'
                        ? value
                        : value !== undefined
                          ? JSON.stringify(value, null, 2)
                          : ''
                    }
                    onChange={(e) => {
                        handle(e.target.value);
                    }}
                />
            )}

            {prop.type === 'KEY_VALUE_ARRAY' && (
                <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                    {(value || []).map((entry: { key: string; value: string }, index: number) => (
                        <div key={index} style={{display: 'flex', alignItems: 'center', gap: 8}}>
                            <input
                                placeholder="Key"
                                value={entry.key}
                                onChange={(e) => {
                                    const updated = [...(value || [])];
                                    updated[index] = {...updated[index], key: e.target.value};
                                    handle(updated);
                                }}
                                style={{
                                    padding: '6px 8px',
                                    border: '1px solid #ccc',
                                    borderRadius: 4,
                                    flex: 1,
                                }}
                            />
                            <input
                                placeholder="Value"
                                value={entry.value}
                                onChange={(e) => {
                                    const updated = [...(value || [])];
                                    updated[index] = {...updated[index], value: e.target.value};
                                    handle(updated);
                                }}
                                style={{
                                    padding: '6px 8px',
                                    border: '1px solid #ccc',
                                    borderRadius: 4,
                                    flex: 1,
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    const updated = [...(value || [])];
                                    updated.splice(index, 1);
                                    handle(updated);
                                }}
                                style={{
                                    padding: '6px 10px',
                                    border: '1px solid #ccc',
                                    borderRadius: 4,
                                    backgroundColor: '#f9f9f9',
                                    cursor: 'pointer',
                                }}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={() => handle([...(value || []), {key: '', value: ''}])}
                        style={{
                            marginTop: 6,
                            padding: '6px 10px',
                            border: '1px solid #ccc',
                            borderRadius: 4,
                            backgroundColor: '#f3f4f6',
                            alignSelf: 'flex-start',
                            cursor: 'pointer',
                        }}
                    >
                        + Add Pair
                    </button>
                </div>
            )}
            {prop.type === 'ARRAY' && (
                <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                    {(value || []).map((entry: string, index: number) => (
                        <div key={index} style={{display: 'flex', alignItems: 'center', gap: 8}}>
                            <input
                                type="text"
                                value={entry}
                                onChange={(e) => {
                                    const updated = [...value];
                                    updated[index] = e.target.value;
                                    handle(updated);
                                }}
                                style={{
                                    padding: '6px 8px',
                                    border: '1px solid #ccc',
                                    borderRadius: 4,
                                    flex: 1,
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    const updated = [...value];
                                    updated.splice(index, 1);
                                    handle(updated);
                                }}
                                style={{
                                    padding: '6px 10px',
                                    border: '1px solid #ccc',
                                    borderRadius: 4,
                                    backgroundColor: '#f3f4f6',
                                    cursor: 'pointer',
                                }}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={() => handle([...(value || []), ''])}
                        style={{
                            padding: '6px 12px',
                            border: '1px solid #ccc',
                            borderRadius: 4,
                            backgroundColor: '#f3f4f6',
                            alignSelf: 'flex-start',
                            cursor: 'pointer',
                        }}
                    >
                        + Add Item
                    </button>
                </div>
            )}
            {prop.type === 'CODE' && (
                <div style={{marginTop: 8}}>
                    <CodeEditor value={value || ''} onChange={handle}/>
                </div>
            )}

            {renderDescription()}
        </div>
    );
};

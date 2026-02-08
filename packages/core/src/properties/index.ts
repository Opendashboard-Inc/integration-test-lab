import {WithVisibleIf} from "../utils/visibleIf";
import {IntegrationContext} from "../context";

export type PropertyType =
    | 'SHORT_TEXT'
    | 'LONG_TEXT'
    | 'DROPDOWN'
    | 'STATIC_DROPDOWN'
    | 'SWITCH'
    | 'NUMBER'
    | 'FILE'
    | 'DATE'
    | 'JSON'
    | 'ARRAY'
    | 'KEY_VALUE_ARRAY'
    | 'CODE';

export interface BaseProperty<T = any> extends WithVisibleIf {
    type: PropertyType;
    displayName: string;
    description?: string;
    required?: boolean;
    defaultValue?: T;
    refreshers?: string[];
}

export interface ShortTextProperty extends BaseProperty<string> {
    type: 'SHORT_TEXT';
}

export interface LongTextProperty extends BaseProperty<string> {
    type: 'LONG_TEXT';
}

export type DropdownOption = { label: string; value: string };

export interface DropdownProperty extends BaseProperty<string[] | string> {
    type: 'DROPDOWN';
    multiple?: boolean;
    disabled?: boolean;
    placeholder?: string;
    options: (ctx: IntegrationContext) => Promise<Array<DropdownOption>>;
}

export interface StaticDropdownProperty extends BaseProperty<string[] | string> {
    type: 'STATIC_DROPDOWN';
    multiple?: boolean;
    disabled?: boolean;
    placeholder?: string;
    options: Array<DropdownOption>;
}


export interface SwitchProperty extends BaseProperty<boolean> {
    type: 'SWITCH';
}

export interface FileProperty extends BaseProperty<string> {
    type: 'FILE';
    acceptedTypes?: string[];
}

export interface NumberProperty extends BaseProperty<number> {
    type: 'NUMBER';
}

export interface DateProperty extends BaseProperty<string> {
    type: 'DATE';
}

export interface JsonProperty extends BaseProperty<string> {
    type: 'JSON';
}

export interface ArrayProperty extends BaseProperty<string[]> {
    type: 'ARRAY';
    maxItems?: number;
    acceptedTypes?: string[]; // e.g., ['image/png', 'image/jpeg']
    itemsType?: 'SHORT_TEXT' | 'LONG_TEXT' | 'FILE' | 'NUMBER' | 'DATE'; // e.g., 'SHORT_TEXT', 'FILE', etc.
}

export interface KeyValueArrayProperty extends BaseProperty<{ key: string; value: string }[]> {
    type: 'KEY_VALUE_ARRAY';
    defaultValue?: { key: string; value: string }[];
    maxItems?: number;
    required?: boolean;
}

export interface CodeProperty extends BaseProperty<string> {
    type: 'CODE';
}


export type AnyProperty =
    | ShortTextProperty
    | LongTextProperty
    | DropdownProperty
    | StaticDropdownProperty
    | SwitchProperty
    | FileProperty
    | NumberProperty
    | DateProperty
    | JsonProperty
    | ArrayProperty
    | KeyValueArrayProperty
    | CodeProperty;


export const Property = {
    ShortText: (config: Omit<ShortTextProperty, 'type'>): ShortTextProperty => ({
        type: 'SHORT_TEXT',
        ...config,
    }),
    LongText: (config: Omit<LongTextProperty, 'type'>): LongTextProperty => ({
        type: 'LONG_TEXT',
        ...config,
    }),
    Dropdown: (config: Omit<DropdownProperty, 'type'>): DropdownProperty => ({
        type: 'DROPDOWN',
        ...config,
    }),
    StaticDropdown: (
        config: Omit<StaticDropdownProperty, 'type'>
    ): StaticDropdownProperty => ({
        type: 'STATIC_DROPDOWN',
        ...config,
    }),
    Switch: (config: Omit<SwitchProperty, 'type'>): SwitchProperty => ({
        type: 'SWITCH',
        ...config,
    }),
    File: (config: Omit<FileProperty, 'type'>): FileProperty => ({
        type: 'FILE',
        ...config,
    }),
    Number: (config: Omit<NumberProperty, 'type'>): NumberProperty => ({
        type: 'NUMBER',
        ...config,
    }),
    Date: (config: Omit<DateProperty, 'type'>): DateProperty => ({
        type: 'DATE',
        ...config,
    }),
    Json: (config: Omit<JsonProperty, 'type'>): JsonProperty => ({
        type: 'JSON',
        ...config,
    }),
    Array: (config: Omit<ArrayProperty, 'type'>): ArrayProperty => ({
        type: 'ARRAY',
        ...config,
    }),
    KeyValueArray: (config: Omit<KeyValueArrayProperty, 'type'>): KeyValueArrayProperty => ({
        type: 'KEY_VALUE_ARRAY',
        ...config,
    }),
    Code: (config: Omit<CodeProperty, 'type'>): CodeProperty => ({
        type: 'CODE',
        ...config,
    }),

};
  
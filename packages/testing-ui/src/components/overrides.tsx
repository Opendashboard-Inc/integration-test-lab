// import {
//     Input,
//     Textarea,
//     Select,
//     Switch,
//     DatePicker,
//     FileUpload,
//     JsonEditor,
// } from '@opendashboard-inc/ui'; // hypothetical design system
//
// import { FieldRendererComponentProps } from './FieldRenderer';
// import {
//     Input,
//     Textarea,
//     Select,
//     Switch,
//     DatePicker,
//     FileUpload,
//     JsonEditor,
// } from '@opendashboard-inc/ui';
//
// export const fieldRendererOverrides: Partial<{
//     [key in FieldRendererComponentProps['prop']['type']]: React.FC<FieldRendererComponentProps>;
// }> = {
//     SHORT_TEXT: ({ value, onChange }) => (
//         <Input value={value} onChange={(e) => onChange(e.target.value)} />
//     ),
//     LONG_TEXT: ({ value, onChange }) => (
//         <Textarea value={value} onChange={(e) => onChange(e.target.value)} />
//     ),
//     STATIC_DROPDOWN: ({ value, onChange, options = [] }) => (
//         <Select
//             options={options}
//             value={value}
//             onChange={onChange}
//             isMulti
//         />
//     ),
//     DROPDOWN: ({ value, onChange, options = [], loading, error, refreshOptions }) => (
//         <div>
//             <Select
//                 options={options}
//                 value={value}
//                 onChange={onChange}
//                 isMulti
//                 isLoading={loading}
//             />
//             {error && (
//                 <div className="error-text">
//                     {error}{' '}
//                     {refreshOptions && (
//                         <button type="button" onClick={refreshOptions} className="small-button">
//                             Retry
//                         </button>
//                     )}
//                 </div>
//             )}
//         </div>
//     ),
//     SWITCH: ({ value, onChange }) => (
//         <Switch checked={!!value} onCheckedChange={onChange} />
//     ),
//     DATE: ({ value, onChange }) => (
//         <DatePicker value={value} onChange={onChange} />
//     ),
//     FILE: ({ onChange }) => (
//         <FileUpload onUpload={(file) => onChange(file.name)} />
//     ),
//     NUMBER: ({ value, onChange }) => (
//         <Input
//             type="number"
//             value={value}
//             onChange={(e) => onChange(parseFloat(e.target.value))}
//         />
//     ),
//     JSON: ({ value, onChange }) => (
//         <JsonEditor
//             value={typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
//             onChange={(val) => {
//                 try {
//                     const parsed = JSON.parse(val);
//                     onChange(parsed);
//                 } catch {
//                     onChange(val);
//                 }
//             }}
//         />
//     ),
// };
//
//
// <FieldRenderer
//     key={key}
//     propKey={key}
//     prop={prop}
//     value={input[key]}
//     onChange={handleChange}
//     dropdownOptions={dropdownOptions[key]?.options}
//     loading={dropdownOptions[key]?.loading}
//     error={dropdownOptions[key]?.error}
//     refreshOptions={() => {
//         setDropdownOptions((prev) => ({
//             ...prev,
//             [key]: { loading: true, options: [], error: undefined },
//         }));
//     }}
//     components={fieldRendererOverrides}
// />

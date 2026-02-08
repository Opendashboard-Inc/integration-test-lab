// integration-core-ui/src/FieldList.tsx

import React from 'react';
import {FieldRenderer} from './fieldRenderer';
import {useFieldRendererContext} from "./fieldRendererProvider";

type FieldListProps = {};

export const FieldList: React.FC<FieldListProps> = () => {
    const {definition, components} = useFieldRendererContext()
    return (
        <div className="field-list">
            {Object.entries(definition).map(([key, prop]) => {
                return (
                    <div key={key} className="field-wrapper">
                        <FieldRenderer
                            propKey={key}
                            prop={prop}
                            components={components}
                        />
                    </div>
                );
            })}
        </div>
    );
};

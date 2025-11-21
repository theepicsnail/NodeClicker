import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { NODE_DEFINITIONS } from '../../logic/NodeDefinitions';

const SplitterNode = ({ data }) => {
    console.log("SplitterNode", data)
    const definition = NODE_DEFINITIONS['splitterNode'];

    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '4px',
            background: 'var(--node-bg)',
            border: '1px solid var(--accent-color)',
            width: '50px',
            height: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            position: 'relative'
        }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                Split
            </div>

            {/* Input Handles */}
            {definition.inputs.map((input) => (
                <Handle
                    key={input.id}
                    type="target"
                    position={input.position}
                    id={input.id === 'input' ? undefined : input.id}
                    style={{ background: 'var(--warning-color)', ...input.style }}
                />
            ))}

            {/* Output Handles */}
            {definition.outputs.map((output) => (
                <Handle
                    key={output.id}
                    type="source"
                    position={output.position}
                    id={output.id}
                    style={{ background: 'var(--accent-color)', ...output.style }}
                />
            ))}
        </div>
    );
};

export default SplitterNode;

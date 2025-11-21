import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { NODE_DEFINITIONS } from '../../logic/NodeDefinitions';

const JoinerNode = ({ data }) => {
    const definition = NODE_DEFINITIONS['joinerNode'];

    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '5%',
            background: 'var(--node-bg)',
            border: '1px solid var(--success-color)',
            width: '60px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
        }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--success-color)' }}>
                Join
            </div>

            {/* Input Handles */}
            {definition.inputs.map((input) => (
                <Handle
                    key={input.id}
                    type="target"
                    position={input.position}
                    id={input.id}
                    style={{ background: 'var(--success-color)', ...input.style }}
                />
            ))}

            {/* Output Handles */}
            {definition.outputs.map((output) => (
                <Handle
                    key={output.id}
                    type="source"
                    position={output.position}
                    id={output.id === 'output' ? undefined : output.id}
                    style={{ background: 'var(--success-color)', ...output.style }}
                />
            ))}
        </div>
    );
};

export default JoinerNode;

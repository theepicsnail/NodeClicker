import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { NODE_DEFINITIONS } from '../../logic/NodeDefinitions';

const ReceiverNode = ({ data }) => {
    const definition = NODE_DEFINITIONS['receiverNode'];

    return (
        <div className="node-container" style={{
            padding: '15px',
            borderRadius: '50%',
            background: 'var(--node-bg)',
            border: '2px solid var(--success-color)',
            width: '80px',
            height: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.2)'
        }}>
            <div style={{ fontWeight: 'bold', color: 'var(--success-color)' }}>
                Receiver
            </div>

            {/* Input Handles */}
            {definition.inputs.map((input) => (
                <Handle
                    key={input.id}
                    type="target"
                    position={input.position}
                    id={input.id}
                    style={{ background: 'var(--success-color)', width: '12px', height: '12px', ...input.style }}
                />
            ))}
        </div>
    );
};

export default ReceiverNode;

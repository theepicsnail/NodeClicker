import React from 'react';
import { Handle, Position } from '@xyflow/react';

const JoinerNode = ({ data }) => {
    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '50%',
            background: 'var(--node-bg)',
            border: '1px solid var(--success-color)',
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
        }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--success-color)' }}>
                Join
            </div>

            {/* Input Handles */}
            <Handle
                type="target"
                position={Position.Left}
                id="top"
                style={{ background: 'var(--success-color)', top: '30%' }}
            />
            <Handle
                type="target"
                position={Position.Left}
                id="bottom"
                style={{ background: 'var(--success-color)', top: '70%' }}
            />

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: 'var(--success-color)' }}
            />
        </div>
    );
};

export default JoinerNode;

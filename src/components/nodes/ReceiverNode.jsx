import React from 'react';
import { Handle, Position } from '@xyflow/react';

const ReceiverNode = ({ data }) => {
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

            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                style={{ background: 'var(--success-color)', width: '12px', height: '12px' }}
            />
        </div>
    );
};

export default ReceiverNode;

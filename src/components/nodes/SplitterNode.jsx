import React from 'react';
import { Handle, Position } from '@xyflow/react';

const SplitterNode = ({ data }) => {
    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '50%',
            background: 'var(--node-bg)',
            border: '1px solid var(--accent-color)',
            width: '60px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
        }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                Split
            </div>

            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                style={{ background: 'var(--warning-color)' }}
            />

            {/* Output Handles */}
            <Handle
                type="source"
                position={Position.Top}
                id="top"
                style={{ background: 'var(--accent-color)', top: '10%' }}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                style={{ background: 'var(--accent-color)', bottom: '10%' }}
            />
        </div>
    );
};

export default SplitterNode;

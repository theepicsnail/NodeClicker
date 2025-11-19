import React, { useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useGame } from '../../context/GameContext';

const ButtonNode = ({ id, data }) => {
    const { triggerPulse } = useGame();

    const handleClick = () => {
        triggerPulse(id, 1);
        // Optional: Add visual feedback or particle effect here
    };

    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '8px',
            background: 'var(--node-bg)',
            border: '1px solid var(--node-border)',
            minWidth: '100px',
            textAlign: 'center'
        }}>
            <div style={{ marginBottom: '5px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                {data.label}
            </div>
            <button
                className="btn btn-primary"
                onClick={handleClick}
                style={{ width: '100%' }}
            >
                Click
            </button>

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: 'var(--accent-color)' }}
            />
        </div>
    );
};

export default ButtonNode;

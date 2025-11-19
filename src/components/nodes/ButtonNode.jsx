import React, { useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useGame } from '../../context/GameContext';

const ButtonNode = ({ data }) => {
    const { addResource } = useGame();

    const handleClick = useCallback(() => {
        addResource('clicks', 1);
        // Optional: Add visual feedback or particle effect here
    }, [addResource]);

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

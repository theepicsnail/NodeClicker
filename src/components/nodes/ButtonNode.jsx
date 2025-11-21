import React, { useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useGame } from '../../context/GameContext';
import { NODE_DEFINITIONS } from '../../logic/NodeDefinitions';

const ButtonNode = ({ id, data }) => {
    const { triggerPulse } = useGame();

    const handleClick = () => {
        console.log('Button clicked');
        triggerPulse(id, 1);
        // Optional: Add visual feedback or particle effect here
    };

    const definition = NODE_DEFINITIONS['buttonNode'];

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

            {/* Output Handles */}
            {definition.outputs.map((output) => (
                <Handle
                    key={output.id}
                    type="source"
                    position={output.position}
                    id={output.id === 'output' ? undefined : output.id} // Default handle often has no ID or 'default'
                    style={{ background: 'var(--accent-color)', ...output.style }}
                />
            ))}
        </div>
    );
};

export default ButtonNode;

import React, { useMemo } from 'react';
import { useGame } from '../context/GameContext';

const Inspector = () => {
    const { nodes, resources, addResource, updateNodeData, removeNode } = useGame();

    const selectedNode = useMemo(() => nodes.find((n) => n.selected), [nodes]);

    if (!selectedNode) return null;

    const handleDelete = () => {
        removeNode(selectedNode.id);
    };

    const handleUpgrade = () => {
        if (selectedNode.type === 'factoryNode') {
            const currentRate = selectedNode.data.productionRate || 1;
            const cost = Math.floor(currentRate * 10); // Simple cost scaling

            if (resources.clicks >= cost) {
                addResource('clicks', -cost);
                updateNodeData(selectedNode.id, { productionRate: currentRate + 1 });
            }
        }
    };

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 10,
            background: 'rgba(15, 15, 19, 0.9)',
            padding: '15px',
            borderRadius: '12px',
            border: '1px solid var(--node-border)',
            backdropFilter: 'blur(10px)',
            width: '200px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
        }}>
            <h3 style={{ margin: '0 0 5px 0', color: 'var(--accent-color)' }}>
                {selectedNode.data.label || 'Node'}
            </h3>

            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Type: {selectedNode.type}
            </div>

            {selectedNode.type === 'factoryNode' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div style={{ fontSize: '0.9rem' }}>
                        Rate: <span style={{ color: 'var(--warning-color)' }}>{selectedNode.data.productionRate || 1}/s</span>
                    </div>

                    {/* Upgrade Button */}
                    {(() => {
                        const currentRate = selectedNode.data.productionRate || 1;
                        const cost = Math.floor(currentRate * 10);
                        const canAfford = resources.clicks >= cost;

                        return (
                            <button
                                className="btn"
                                onClick={handleUpgrade}
                                disabled={!canAfford}
                                style={{
                                    marginTop: '5px',
                                    borderColor: canAfford ? 'var(--success-color)' : 'var(--node-border)',
                                    color: canAfford ? 'var(--success-color)' : 'var(--text-secondary)',
                                    opacity: canAfford ? 1 : 0.5
                                }}
                            >
                                Upgrade (+1/s) <br />
                                <span style={{ fontSize: '0.8rem' }}>Cost: {cost}</span>
                            </button>
                        );
                    })()}
                </div>
            )}

            <div style={{ borderTop: '1px solid var(--node-border)', margin: '5px 0' }} />

            {/* Delete Button - hidden for receiver nodes */}
            {selectedNode.type !== 'receiverNode' && (
                <button
                    className="btn"
                    onClick={handleDelete}
                    style={{
                        width: '100%',
                        fontSize: '0.9rem',
                        marginTop: '10px',
                        borderColor: 'var(--error-color)',
                        color: 'var(--error-color)'
                    }}
                >
                    Delete Node
                </button>
            )}
        </div>
    );
};

export default Inspector;

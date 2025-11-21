import React, { useCallback, useState, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useGame } from '../../context/GameContext';
import { FactoryBehavior } from '../../logic/behaviors/FactoryBehavior';
import { NODE_DEFINITIONS } from '../../logic/NodeDefinitions';

const FactoryNode = ({ data, id }) => {
    const { updateNodeData } = useGame();
    const definition = NODE_DEFINITIONS['factoryNode'];

    const isBoosting = data.boostEndTime && data.boostEndTime > Date.now();
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        if (isBoosting) {
            const interval = setInterval(() => {
                const remaining = Math.max(0, data.boostEndTime - Date.now());
                setTimeLeft(remaining);
                if (remaining <= 0) {
                    // Boost ended
                }
            }, 100);
            return () => clearInterval(interval);
        } else {
            setTimeLeft(0);
        }
    }, [isBoosting, data.boostEndTime]);

    const handleBoost = useCallback(() => {
        if (isBoosting) return;
        updateNodeData(id, { boostEndTime: Date.now() + 5000 });
    }, [id, isBoosting, updateNodeData]);

    const currentRate = FactoryBehavior.getProductionRate({ data });

    // Calculate upgrade cost based on base rate, not boosted rate
    const baseRate = data.productionRate || 1;
    const upgradeCost = Math.floor(baseRate * 10);
    const upgradeProgress = data.upgradeProgress || 0;

    // Helper to find handle definition
    const getHandleDef = (id) => definition.inputs.find(h => h.id === id) || {};

    return (
        <div className="node-container" style={{
            padding: '10px',
            borderRadius: '8px',
            background: 'var(--node-bg)',
            border: '1px solid var(--warning-color)',
            minWidth: '140px',
            textAlign: 'center',
            boxShadow: isBoosting ? '0 0 10px var(--warning-color)' : 'none',
            transition: 'box-shadow 0.3s ease',
            position: 'relative'
        }}>
            {/* Input Handles - Moved to root for edge positioning */}
            {/* Input Handles - Moved to root for edge positioning */}
            <Handle
                type="target"
                position={getHandleDef('boost-input').position || Position.Left}
                id="boost-input"
                style={{ background: 'var(--warning-color)', ...(getHandleDef('boost-input').style || {}) }}
            />
            <Handle
                type="target"
                position={getHandleDef('upgrade-input').position || Position.Left}
                id="upgrade-input"
                style={{ background: 'var(--success-color)', ...(getHandleDef('upgrade-input').style || {}) }}
            />

            <div style={{ marginBottom: '5px', fontWeight: 'bold', color: 'var(--warning-color)' }}>
                Factory
            </div>
            <div style={{ fontSize: '0.8rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>
                Rate: {currentRate}/s
            </div>

            {/* Boost Section */}
            <div style={{ position: 'relative', marginBottom: '5px' }}>
                <button
                    className="btn"
                    onClick={handleBoost}
                    disabled={isBoosting}
                    style={{
                        width: '100%',
                        fontSize: '0.8rem',
                        borderColor: isBoosting ? 'var(--accent-color)' : 'var(--node-border)',
                        color: isBoosting ? 'var(--accent-color)' : 'var(--text-primary)',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${(timeLeft / 5000) * 100}%`,
                        background: 'rgba(255, 255, 255, 0.1)',
                        transition: 'width 0.1s linear'
                    }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>
                        {isBoosting ? 'Boosting!' : 'Boost'}
                    </span>
                </button>
            </div>

            {/* Upgrade Section */}
            <div style={{ position: 'relative', marginTop: '5px' }}>
                <div style={{
                    width: '100%',
                    height: '4px',
                    background: 'var(--node-border)',
                    borderRadius: '2px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: `${Math.min(100, (upgradeProgress / upgradeCost) * 100)}%`,
                        height: '100%',
                        background: 'var(--success-color)',
                        transition: 'width 0.2s ease'
                    }} />
                </div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Upgrade: {Math.floor(upgradeProgress)} / {upgradeCost}
                </div>
            </div>

            {/* Output Handle */}
            {definition.outputs.map((output) => (
                <Handle
                    key={output.id}
                    type="source"
                    position={output.position}
                    id={output.id === 'output' ? undefined : output.id}
                    style={{ background: 'var(--warning-color)', ...output.style }}
                />
            ))}
        </div>
    );
};

export default FactoryNode;

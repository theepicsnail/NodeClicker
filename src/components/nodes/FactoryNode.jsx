import React, { useCallback, useState, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useGame } from '../../context/GameContext';

const FactoryNode = ({ data, id }) => {
    const { updateNodeData } = useGame();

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

    const boostMultiplier = isBoosting ? 2 : 1;
    const currentRate = data.productionRate || 1;
    const upgradeCost = Math.floor(currentRate * 10);
    const upgradeProgress = data.upgradeProgress || 0;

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
            <div style={{ marginBottom: '5px', fontWeight: 'bold', color: 'var(--warning-color)' }}>
                Factory
            </div>
            <div style={{ fontSize: '0.8rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>
                Rate: {currentRate * boostMultiplier}/s
            </div>

            {/* Boost Section */}
            <div style={{ position: 'relative', marginBottom: '5px' }}>
                <div style={{ position: 'absolute', left: '-25px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>Boost</div>
                <Handle
                    type="target"
                    position={Position.Left}
                    id="boost-input"
                    style={{ background: 'var(--warning-color)', left: '-10px', top: '50%', transform: 'translateY(-50%)' }}
                />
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
                <div style={{ position: 'absolute', left: '-25px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>Upgr</div>
                <Handle
                    type="target"
                    position={Position.Left}
                    id="upgrade-input"
                    style={{ background: 'var(--success-color)', left: '-10px', top: '50%', transform: 'translateY(-50%)' }}
                />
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
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: 'var(--warning-color)' }}
            />
        </div>
    );
};

export default FactoryNode;

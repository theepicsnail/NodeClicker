import React from 'react';
import { useReactFlow } from '@xyflow/react';
import { useGame } from '../context/GameContext';

const Shop = () => {
    const { resources, addResource, tryConsumeResource, addNode } = useGame();
    const { screenToFlowPosition } = useReactFlow();

    const getCenterPosition = () => {
        return screenToFlowPosition({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
        });
    };

    const buyButton = () => {
        addNode('buttonNode', getCenterPosition());
    };

    const buyFactory = () => {
        if (tryConsumeResource('clicks', 10)) {
            addNode('factoryNode', getCenterPosition());
        }
    };

    const buySplitter = () => {
        if (tryConsumeResource('clicks', 5)) {
            addNode('splitterNode', getCenterPosition());
        }
    };

    const buyJoiner = () => {
        if (tryConsumeResource('clicks', 5)) {
            addNode('joinerNode', getCenterPosition());
        }
    };

    return (
        <div className="shop" style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            padding: '15px',
            background: 'var(--node-bg)',
            border: '1px solid var(--node-border)',
            borderRadius: '8px',
            minWidth: '200px',
            zIndex: 10,
        }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px', color: 'var(--text-primary)' }}>Shop</h3>
            <div style={{
                marginBottom: '15px',
                padding: '8px',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '4px',
                color: 'var(--text-primary)',
                fontWeight: 'bold',
                textAlign: 'center'
            }}>
                Saved Clicks: {Math.floor(resources.clicks)}
            </div>

            {/* Button Node (Free) */}
            <button
                className="btn"
                onClick={buyButton}
                style={{
                    width: '100%',
                    marginBottom: '10px',
                    borderColor: 'var(--accent-color)',
                    color: 'var(--accent-color)'
                }}
            >
                Click Button (Free)
            </button>

            {/* Factory Node */}
            <button
                className="btn"
                onClick={buyFactory}
                disabled={resources.clicks < 10}
                style={{
                    width: '100%',
                    marginBottom: '10px',
                    borderColor: resources.clicks >= 10 ? 'var(--warning-color)' : 'var(--node-border)',
                    color: resources.clicks >= 10 ? 'var(--warning-color)' : 'var(--text-secondary)',
                    opacity: resources.clicks >= 10 ? 1 : 0.5
                }}
            >
                Buy Factory (10)
            </button>

            {/* Splitter Node */}
            <button
                className="btn"
                onClick={buySplitter}
                disabled={resources.clicks < 5}
                style={{
                    width: '100%',
                    marginBottom: '10px',
                    borderColor: resources.clicks >= 5 ? 'var(--accent-color)' : 'var(--node-border)',
                    color: resources.clicks >= 5 ? 'var(--accent-color)' : 'var(--text-secondary)',
                    opacity: resources.clicks >= 5 ? 1 : 0.5
                }}
            >
                Buy Splitter (5)
            </button>

            {/* Joiner Node */}
            <button
                className="btn"
                onClick={buyJoiner}
                disabled={resources.clicks < 5}
                style={{
                    width: '100%',
                    borderColor: resources.clicks >= 5 ? 'var(--success-color)' : 'var(--node-border)',
                    color: resources.clicks >= 5 ? 'var(--success-color)' : 'var(--text-secondary)',
                    opacity: resources.clicks >= 5 ? 1 : 0.5
                }}
            >
                Buy Joiner (5)
            </button>
        </div>
    );
};

export default Shop;

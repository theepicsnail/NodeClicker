import React from 'react';
import { useGame } from '../context/GameContext';

const Shop = () => {
    const { resources, addResource, addNode } = useGame();
    const factoryCost = 10;
    const splitterCost = 5;

    const buyFactory = () => {
        if (resources.clicks >= factoryCost) {
            addResource('clicks', -factoryCost);
            // Place it near the center or random position for now
            // Ideally we let the user drag it in, but click-to-spawn is easier for MVP
            addNode('factoryNode', { x: Math.random() * 400, y: Math.random() * 400 });
        }
    };

    const buySplitter = () => {
        if (resources.clicks >= splitterCost) {
            addResource('clicks', -splitterCost);
            addNode('splitterNode', { x: Math.random() * 400, y: Math.random() * 400 });
        }
    };

    if (resources.clicks < 10 && !document.getElementById('factory-node-exists')) {
        // Hide if not enough clicks and haven't unlocked yet (simplified check)
        // Better check: check if any factory nodes exist
        // But for now, just show if >= 10
        if (resources.clicks < 10) return null;
    }

    return (
        <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            background: 'rgba(15, 15, 19, 0.9)',
            padding: '10px 20px',
            borderRadius: '12px',
            border: '1px solid var(--node-border)',
            display: 'flex',
            gap: '10px',
            backdropFilter: 'blur(10px)',
        }}>
            <button
                className="btn"
                onClick={buyFactory}
                disabled={resources.clicks < factoryCost}
                style={{
                    borderColor: resources.clicks >= factoryCost ? 'var(--warning-color)' : 'var(--node-border)',
                    color: resources.clicks >= factoryCost ? 'var(--warning-color)' : 'var(--text-secondary)',
                    opacity: resources.clicks >= factoryCost ? 1 : 0.5
                }}
            >
                Buy Factory ({factoryCost})
            </button>
            <button
                className="btn"
                onClick={buySplitter}
                disabled={resources.clicks < splitterCost}
                style={{
                    borderColor: resources.clicks >= splitterCost ? 'var(--accent-color)' : 'var(--node-border)',
                    color: resources.clicks >= splitterCost ? 'var(--accent-color)' : 'var(--text-secondary)',
                    opacity: resources.clicks >= splitterCost ? 1 : 0.5
                }}
            >
                Buy Splitter ({splitterCost})
            </button>
        </div>
    );
};

export default Shop;

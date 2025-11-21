import React, { useEffect } from 'react';
import { render, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GameProvider, useGame } from './GameContext';

// Mock @xyflow/react hooks
vi.mock('@xyflow/react', () => {
    const React = require('react');
    return {
        useNodesState: (initial) => {
            const [nodes, setNodes] = React.useState(initial);
            const onNodesChange = vi.fn();
            return [nodes, setNodes, onNodesChange];
        },
        useEdgesState: (initial) => {
            const [edges, setEdges] = React.useState(initial);
            const onEdgesChange = vi.fn();
            return [edges, setEdges, onEdgesChange];
        },
        addEdge: (edge, edges) => [...edges, edge],
        Position: { Left: 'left', Right: 'right' },
        Handle: () => null,
    };
});

// Mock NodeRegistry to avoid dependency on full implementation if needed,
// but we want to test the real logic, so we'll use the real one if possible.
// However, GameContext imports NodeRegistry. Let's assume it works.

// Test Component to interact with Context
const TestComponent = ({ onReady }) => {
    const game = useGame();
    useEffect(() => {
        onReady(game);
    }, [game, onReady]);
    return null;
};

describe('GameContext Double Upgrade Bug', () => {
    let gameContext;

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should only add 1 to upgrade progress per click', async () => {
        let capturedGame;
        const onReady = (game) => {
            capturedGame = game;
        };

        render(
            <React.StrictMode>
                <GameProvider>
                    <TestComponent onReady={onReady} />
                </GameProvider>
            </React.StrictMode>
        );

        // Wait for initial nodes to be set (useEffect in GameProvider)
        await act(async () => {
            vi.advanceTimersByTime(0);
        });

        // Setup: Clear existing nodes and set up our test scenario
        // Button -> Factory (upgrade-input)
        await act(async () => {
            capturedGame.setNodes([
                {
                    id: 'btn',
                    type: 'buttonNode',
                    data: { label: 'Click' },
                    position: { x: 0, y: 0 }
                },
                {
                    id: 'factory',
                    type: 'factoryNode',
                    data: { label: 'Factory', productionRate: 1, upgradeProgress: 0 },
                    position: { x: 100, y: 0 }
                }
            ]);
            capturedGame.setEdges([
                {
                    id: 'e1',
                    source: 'btn',
                    target: 'factory',
                    targetHandle: 'upgrade-input',
                    data: { flowRate: 1 }
                }
            ]);
        });

        // Verify initial state
        let factory = capturedGame.nodes.find(n => n.id === 'factory');
        expect(factory.data.upgradeProgress).toBe(0);

        // Trigger click
        console.log('Triggering pulse...');
        await act(async () => {
            capturedGame.triggerPulse('btn', 1);
        });

        // Advance time to process the tick (GameContext loop runs every 100ms)
        await act(async () => {
            vi.advanceTimersByTime(100);
        });

        // Advance time for state updates (setTimeout in GameContext)
        // Advance time for state updates (setTimeout in GameContext)
        await act(async () => {
            vi.advanceTimersByTime(10);
        });

        // Check result
        factory = capturedGame.nodes.find(n => n.id === 'factory');
        console.log('Factory state:', factory.data);

        // BUG EXPECTATION: If bug exists, this might be 2
        // CORRECT BEHAVIOR: Should be 1
        expect(factory.data.upgradeProgress).toBe(1);
    });
});

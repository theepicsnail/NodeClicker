import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNodesState, useEdgesState, addEdge } from '@xyflow/react';
import { useNodeOperations } from '../hooks/useNodeOperations';
import { NodeRegistry } from '../logic/NodeRegistry';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
    const [resources, setResources] = useState({ clicks: 0 });
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [copiedNodes, setCopiedNodes] = useState([]);

    // Initialize with a button node and receiver if empty
    useEffect(() => {
        if (nodes.length === 0) {
            setNodes([
                {
                    id: 'start-button',
                    type: 'buttonNode',
                    position: { x: 100, y: 250 },
                    data: { label: 'Click Me' },
                },
                {
                    id: 'main-receiver',
                    type: 'receiverNode',
                    position: { x: 500, y: 250 },
                    data: { label: 'Receiver' },
                },
            ]);
        }
    }, []);

    const addResource = (type, amount) => {
        setResources((prev) => ({
            ...prev,
            [type]: (prev[type] || 0) + amount,
        }));
    };

    const onConnect = useCallback(
        (params) => {
            setEdges((eds) => {
                const sourceNode = nodesRef.current.find(n => n.id === params.source);
                const targetNode = nodesRef.current.find(n => n.id === params.target);

                let filteredEdges = eds;

                // Helper to normalize handle IDs (treat null/undefined/empty as same)
                const normalizeHandle = (h) => (h === null || h === undefined || h === '') ? 'default' : h;

                // For ButtonNode (output node): remove ALL existing edges from this node
                if (sourceNode?.type === 'buttonNode') {
                    filteredEdges = filteredEdges.filter(edge => edge.source !== params.source);
                } else {
                    // For other nodes: remove existing edges from the same source handle
                    // We normalize handles to ensure we catch cases where one might be null and the other undefined
                    filteredEdges = filteredEdges.filter(
                        (edge) => !(
                            edge.source === params.source &&
                            normalizeHandle(edge.sourceHandle) === normalizeHandle(params.sourceHandle)
                        )
                    );
                }

                // For ReceiverNode (input node): remove ALL existing edges to this node
                if (targetNode?.type === 'receiverNode') {
                    filteredEdges = filteredEdges.filter(edge => edge.target !== params.target);
                } else {
                    // For other nodes: remove existing edges to the same target handle
                    filteredEdges = filteredEdges.filter(
                        (edge) => !(
                            edge.target === params.target &&
                            normalizeHandle(edge.targetHandle) === normalizeHandle(params.targetHandle)
                        )
                    );
                }

                // Add the new edge
                return addEdge(params, filteredEdges);
            });
        },
        [setEdges]
    );

    const nodesRef = React.useRef(nodes);
    const edgesRef = React.useRef(edges);
    const manualProductionRef = React.useRef(new Map());

    useEffect(() => {
        nodesRef.current = nodes;
        edgesRef.current = edges;
    }, [nodes, edges]);

    const triggerPulse = useCallback((nodeId, amount = 1) => {
        const current = manualProductionRef.current.get(nodeId) || 0;
        manualProductionRef.current.set(nodeId, current + amount);
    }, []);

    // Game Loop / Tick
    useEffect(() => {
        const tickRate = 100; // 100ms = 10 ticks per second

        const calculateFlow = (nodeId, amount, visited = new Set(), currentNodes, currentEdges, trackFlow) => {
            if (visited.has(nodeId)) return 0;
            visited.add(nodeId);

            const node = currentNodes.find((n) => n.id === nodeId);
            if (!node) return 0;

            // If it's a sink (ButtonNode), we consume the amount
            if (node.type === 'buttonNode') {
                return amount;
            }

            // Find outgoing edges
            const outgoingEdges = currentEdges.filter((e) => e.source === nodeId);
            if (outgoingEdges.length === 0) return 0;

            // Split amount evenly among outputs
            const amountPerEdge = amount / outgoingEdges.length;
            let totalConsumed = 0;

            outgoingEdges.forEach((edge) => {
                const consumed = calculateFlow(edge.target, amountPerEdge, new Set(visited), currentNodes, currentEdges, trackFlow);
                if (consumed > 0) {
                    if (trackFlow) trackFlow(edge.id, consumed * (1000 / tickRate));
                    totalConsumed += consumed;
                }
            });

            return totalConsumed;
        };

        const interval = setInterval(() => {
            const currentNodes = nodesRef.current;
            const currentEdges = edgesRef.current;
            const now = Date.now();

            // Track which nodes received input to trigger effects
            const nodesReceivedInput = new Map(); // nodeId -> { type: string, amount: number }[]
            let collectedClicks = 0;

            setResources((prevResources) => {
                const edgeFlows = new Map(); // Track flow per edge ID

                const trackFlow = (edgeId, amount) => {
                    edgeFlows.set(edgeId, (edgeFlows.get(edgeId) || 0) + amount);
                };

                // Redefine calculateFlow inside the loop or pass the tracking set
                const calculateFlow = (nodeId, amount, visited = new Set(), targetHandle = null) => {
                    if (visited.has(nodeId)) return 0;
                    visited.add(nodeId);

                    const node = currentNodes.find((n) => n.id === nodeId);
                    if (!node) return 0;

                    // Use Registry for input handling
                    const behavior = NodeRegistry.get(node.type);
                    const result = behavior.onReceive(node, targetHandle, amount);

                    if (result) {
                        if (result.type === 'collect') {
                            collectedClicks += result.amount;
                            return result.amount;
                        } else {
                            // Store update for later application
                            if (!nodesReceivedInput.has(nodeId)) {
                                nodesReceivedInput.set(nodeId, []);
                            }
                            nodesReceivedInput.get(nodeId).push(result);
                            return amount; // Consumed
                        }
                    }

                    // If no specific behavior handled it, check for passthrough (outgoing edges)
                    // Find outgoing edges
                    const outgoingEdges = currentEdges.filter((e) => e.source === nodeId);
                    if (outgoingEdges.length === 0) return 0;

                    // Split amount evenly among outputs
                    const amountPerEdge = amount / outgoingEdges.length;
                    let totalConsumed = 0;

                    outgoingEdges.forEach((edge) => {
                        const consumed = calculateFlow(edge.target, amountPerEdge, new Set(visited), edge.targetHandle);
                        if (consumed > 0) {
                            trackFlow(edge.id, consumed * (1000 / tickRate));
                            totalConsumed += consumed;
                        }
                    });

                    return totalConsumed;
                };

                // 1. Process Factories (Continuous Production)
                currentNodes.forEach(node => {
                    const behavior = NodeRegistry.get(node.type);
                    const productionRate = behavior.onTick(node, now, tickRate);

                    if (productionRate > 0) {
                        const productionPerTick = productionRate; // onTick already returns per-tick amount if we implemented it that way?
                        // Wait, onTick in FactoryBehavior returns: rate / (1000 / tickRate)
                        // So it IS the amount for this tick.

                        // Find where this node connects to
                        const outgoingEdges = currentEdges.filter(e => e.source === node.id);

                        outgoingEdges.forEach(edge => {
                            const amount = productionPerTick / outgoingEdges.length;
                            const consumed = calculateFlow(edge.target, amount, new Set(), edge.targetHandle);
                            if (consumed > 0) {
                                trackFlow(edge.id, consumed * (1000 / tickRate));
                            }
                        });
                    }
                });

                // 2. Process Manual Pulses (Discrete Production)
                manualProductionRef.current.forEach((amount, nodeId) => {
                    const outgoingEdges = currentEdges.filter(e => e.source === nodeId);
                    outgoingEdges.forEach(edge => {
                        const amountPerEdge = amount / outgoingEdges.length;
                        const consumed = calculateFlow(edge.target, amountPerEdge, new Set(), edge.targetHandle);
                        if (consumed > 0) {
                            trackFlow(edge.id, consumed * (1000 / tickRate));
                        }
                    });
                });
                manualProductionRef.current.clear();

                // Handle side effects
                if (nodesReceivedInput.size > 0) {
                    // Aggregate updates per node
                    const updates = new Map(); // nodeId -> { boost: bool, upgradeAmount: number }

                    nodesReceivedInput.forEach((results, nodeId) => {
                        if (!updates.has(nodeId)) updates.set(nodeId, { boost: false, upgradeAmount: 0 });
                        const entry = updates.get(nodeId);

                        results.forEach(res => {
                            if (res.type === 'boost') entry.boost = true;
                            if (res.type === 'upgrade') entry.upgradeAmount += res.amount;
                        });
                    });

                    setTimeout(() => {
                        setNodes((nds) => nds.map(node => {
                            if (updates.has(node.id)) {
                                const update = updates.get(node.id);
                                const behavior = NodeRegistry.get(node.type);
                                return behavior.applyUpdates(node, update);
                            }
                            return node;
                        }));
                    }, 0);
                }

                // Update edges with new flow rates if changed
                setTimeout(() => {
                    setEdges((prevEdges) => {
                        let hasChanges = false;
                        const newEdges = prevEdges.map(edge => {
                            const newRate = edgeFlows.get(edge.id) || 0;
                            if (Math.abs((edge.data?.flowRate || 0) - newRate) > 0.01) {
                                hasChanges = true;
                                return { ...edge, data: { ...edge.data, flowRate: newRate } };
                            }
                            return edge;
                        });
                        return hasChanges ? newEdges : prevEdges;
                    });
                }, 0);

                return { ...prevResources, clicks: prevResources.clicks + collectedClicks };
            });
        }, tickRate);

        return () => clearInterval(interval);
    }, []); // Empty dependency array so it never resets

    const {
        addNode,
        updateNodeData,
        removeNode,
        copySelectedNodes,
        pasteNodes
    } = useNodeOperations(nodes, setNodes, edges, setEdges, copiedNodes, setCopiedNodes);

    const value = {
        resources,
        addResource,
        nodes,
        setNodes,
        onNodesChange,
        edges,
        setEdges,
        onEdgesChange,
        onConnect,
        addNode,
        updateNodeData,
        removeNode,
        triggerPulse,
        copySelectedNodes,
        pasteNodes,
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

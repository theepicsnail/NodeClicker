import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNodesState, useEdgesState, addEdge } from '@xyflow/react';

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
            const nodesReceivedInput = new Set();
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

                    // If it's a sink (ReceiverNode), we consume the amount AND collect it
                    if (node.type === 'receiverNode') {
                        collectedClicks += amount;
                        return amount;
                    }

                    // If it's a factory
                    if (node.type === 'factoryNode') {
                        if (targetHandle === 'boost-input') {
                            nodesReceivedInput.add({ id: nodeId, type: 'boost' });
                            return amount;
                        } else if (targetHandle === 'upgrade-input') {
                            nodesReceivedInput.add({ id: nodeId, type: 'upgrade', amount });
                            return amount;
                        } else {
                            nodesReceivedInput.add({ id: nodeId, type: 'boost' });
                            return amount;
                        }
                    }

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
                currentNodes.filter(n => n.type === 'factoryNode').forEach(factory => {
                    const baseRate = factory.data.productionRate || 1;
                    const isBoosting = factory.data.boostEndTime && factory.data.boostEndTime > now;
                    const boost = isBoosting ? 2 : 1;
                    const rate = baseRate * boost;

                    const productionPerTick = rate / (1000 / tickRate);

                    // Find where this factory connects to
                    const outgoingEdges = currentEdges.filter(e => e.source === factory.id);

                    outgoingEdges.forEach(edge => {
                        const amount = productionPerTick / outgoingEdges.length;
                        const consumed = calculateFlow(edge.target, amount, new Set(), edge.targetHandle);
                        if (consumed > 0) {
                            trackFlow(edge.id, consumed * (1000 / tickRate));
                            // We DO NOT add to newClicks here. collectedClicks is updated inside calculateFlow
                        }
                    });
                });

                // 2. Process Manual Pulses (Discrete Production)
                manualProductionRef.current.forEach((amount, nodeId) => {
                    const outgoingEdges = currentEdges.filter(e => e.source === nodeId);
                    outgoingEdges.forEach(edge => {
                        const amountPerEdge = amount / outgoingEdges.length;
                        const consumed = calculateFlow(edge.target, amountPerEdge, new Set(), edge.targetHandle);
                        if (consumed > 0) {
                            // For manual pulses, we might want to show a high flow rate for a moment?
                            // Or just add to the trackFlow.
                            // Since trackFlow is "per second", adding a full "1" in 100ms means 10/s rate.
                            trackFlow(edge.id, consumed * (1000 / tickRate));
                        }
                    });
                });
                manualProductionRef.current.clear();

                // Handle side effects
                if (nodesReceivedInput.size > 0) {
                    // We need to accumulate upgrades, so we need to map over nodes and update them
                    // nodesReceivedInput is a Set of objects, but Set equality is by reference.
                    // We should use an array or map for easier processing.
                    const updates = new Map(); // nodeId -> { boost: bool, upgradeAmount: number }

                    nodesReceivedInput.forEach(item => {
                        if (!updates.has(item.id)) updates.set(item.id, { boost: false, upgradeAmount: 0 });
                        const entry = updates.get(item.id);
                        if (item.type === 'boost') entry.boost = true;
                        if (item.type === 'upgrade') entry.upgradeAmount += item.amount;
                    });

                    setTimeout(() => {
                        setNodes((nds) => nds.map(node => {
                            if (updates.has(node.id)) {
                                const update = updates.get(node.id);
                                let newData = { ...node.data };

                                if (update.boost) {
                                    const currentBoostEnd = node.data.boostEndTime || 0;
                                    if (currentBoostEnd < Date.now()) {
                                        newData.boostEndTime = Date.now() + 5000;
                                    }
                                }

                                if (update.upgradeAmount > 0) {
                                    const currentRate = node.data.productionRate || 1;
                                    const upgradeCost = Math.floor(currentRate * 10);
                                    const currentProgress = node.data.upgradeProgress || 0;
                                    let newProgress = currentProgress + update.upgradeAmount;

                                    if (newProgress >= upgradeCost) {
                                        // Level up!
                                        newData.productionRate = currentRate + 1;
                                        newData.upgradeProgress = newProgress - upgradeCost;
                                    } else {
                                        newData.upgradeProgress = newProgress;
                                    }
                                }

                                return { ...node, data: newData };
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

    const addNode = (type, position) => {
        const id = `${type}-${Date.now()}`;
        const newNode = {
            id,
            type,
            position,
            data: {
                label: type === 'factoryNode' ? 'Factory' : type === 'splitterNode' ? 'Splitter' : 'Node',
                productionRate: 1
            },
        };
        setNodes((nds) => nds.concat(newNode));
    };

    const updateNodeData = (id, newData) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === id) {
                    return { ...node, data: { ...node.data, ...newData } };
                }
                return node;
            })
        );
    };

    const removeNode = (id) => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    };

    const copySelectedNodes = () => {
        const selectedNodes = nodes.filter(node => node.selected);
        setCopiedNodes(selectedNodes);
    };

    const pasteNodes = () => {
        if (copiedNodes.length === 0) return;

        const newNodes = copiedNodes.map(node => ({
            ...node,
            id: `${node.type}-${Date.now()}-${Math.random()}`,
            position: {
                x: node.position.x + 50,
                y: node.position.y + 50
            },
            selected: false,
            data: { ...node.data }
        }));

        setNodes((nds) => nds.concat(newNodes));
    };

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

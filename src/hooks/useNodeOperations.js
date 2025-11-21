import { useCallback } from 'react';

export const useNodeOperations = (nodes, setNodes, edges, setEdges, copiedNodes, setCopiedNodes) => {
    const addNode = useCallback((type, position) => {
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
    }, [setNodes]);

    const updateNodeData = useCallback((id, newData) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === id) {
                    return { ...node, data: { ...node.data, ...newData } };
                }
                return node;
            })
        );
    }, [setNodes]);

    const removeNode = useCallback((id) => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    }, [setNodes, setEdges]);

    const copySelectedNodes = useCallback(() => {
        const selectedNodes = nodes.filter(node => node.selected);
        setCopiedNodes(selectedNodes);
    }, [nodes, setCopiedNodes]);

    const pasteNodes = useCallback(() => {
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
    }, [copiedNodes, setNodes]);

    return {
        addNode,
        updateNodeData,
        removeNode,
        copySelectedNodes,
        pasteNodes
    };
};

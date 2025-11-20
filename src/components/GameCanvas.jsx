import React, { useMemo } from 'react';
import { ReactFlow, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useGame } from '../context/GameContext';
import ButtonNode from './nodes/ButtonNode';
import FactoryNode from './nodes/FactoryNode';
import SplitterNode from './nodes/SplitterNode';
import ReceiverNode from './nodes/ReceiverNode';
import JoinerNode from './nodes/JoinerNode';
import CustomEdge from './edges/CustomEdge';

const GameCanvas = () => {
    const { nodes, onNodesChange, edges, onEdgesChange, onConnect, copySelectedNodes, pasteNodes } = useGame();

    const nodeTypes = useMemo(() => ({
        buttonNode: ButtonNode,
        factoryNode: FactoryNode,
        splitterNode: SplitterNode,
        receiverNode: ReceiverNode,
        joinerNode: JoinerNode,
    }), []);

    const edgeTypes = useMemo(() => ({
        default: CustomEdge,
    }), []);

    // Add keyboard event handlers for copy/paste
    React.useEffect(() => {
        const handleKeyDown = (event) => {
            // Check for Ctrl+C or Cmd+C (Mac)
            if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
                event.preventDefault();
                copySelectedNodes();
            }
            // Check for Ctrl+V or Cmd+V (Mac)
            if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
                event.preventDefault();
                pasteNodes();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [copySelectedNodes, pasteNodes]);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                colorMode="dark"
            >
                <Background color="#2a2a35" gap={20} />
                <Controls />
                <MiniMap style={{ background: 'var(--node-bg)' }} nodeColor={'var(--accent-color)'} />
            </ReactFlow>
        </div>
    );
};

export default GameCanvas;

import React from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from '@xyflow/react';

const CustomEdge = ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data,
}) => {
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
            <EdgeLabelRenderer>
                <div
                    style={{
                        position: 'absolute',
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                        fontSize: 12,
                        pointerEvents: 'all',
                    }}
                    className="nodrag nopan"
                >
                    <div style={{
                        background: 'var(--node-bg)',
                        padding: '2px 5px',
                        borderRadius: '4px',
                        border: '1px solid var(--node-border)',
                        color: 'var(--text-secondary)',
                        fontSize: '0.7rem',
                        whiteSpace: 'nowrap'
                    }}>
                        {data?.flowRate ? `${data.flowRate.toFixed(2)}/s` : '0/s'}
                    </div>
                </div>
            </EdgeLabelRenderer>
        </>
    );
};

export default CustomEdge;

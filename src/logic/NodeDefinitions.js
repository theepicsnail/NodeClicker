import { Position } from '@xyflow/react';

export const NODE_DEFINITIONS = {
    'buttonNode': {
        label: 'Button',
        inputs: [],
        outputs: [
            { id: 'output', position: Position.Right }
        ]
    },
    'receiverNode': {
        label: 'Receiver',
        inputs: [
            { id: 'input', position: Position.Left }
        ],
        outputs: []
    },
    'joinerNode': {
        label: 'Joiner',
        inputs: [
            { id: 'top', position: Position.Left, style: { top: '30%' } },
            { id: 'bottom', position: Position.Left, style: { top: '70%' } }
        ],
        outputs: [
            { id: 'output', position: Position.Right }
        ]
    },
    'splitterNode': {
        label: 'Splitter',
        inputs: [
            { id: 'input', position: Position.Left }
        ],
        outputs: [
            { id: 'top', position: Position.Right, style: { top: '30%' } },
            { id: 'bottom', position: Position.Right, style: { top: '70%' } }
        ]
    },
    'factoryNode': {
        label: 'Factory',
        inputs: [
            { id: 'boost-input', position: Position.Left, style: { top: '30%' } },
            { id: 'upgrade-input', position: Position.Left, style: { top: '70%' } }
        ],
        outputs: [
            { id: 'output', position: Position.Right }
        ]
    }
};

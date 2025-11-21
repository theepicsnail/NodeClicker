import { FactoryBehavior } from './behaviors/FactoryBehavior';
import { ReceiverBehavior } from './behaviors/ReceiverBehavior';

const behaviors = {
    'factoryNode': FactoryBehavior,
    'receiverNode': ReceiverBehavior,
    // Default behavior for unknown nodes (or simple passthrough nodes)
    'default': {
        onTick: () => 0,
        onReceive: () => null,
        applyUpdates: (node) => node
    }
};

export const NodeRegistry = {
    get: (type) => {
        return behaviors[type] || behaviors['default'];
    }
};

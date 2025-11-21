export const ReceiverBehavior = {
    onTick: (node, now, tickRate) => {
        return 0; // Receiver doesn't produce anything on its own
    },

    onReceive: (node, targetHandle, amount) => {
        // Receiver collects everything it gets
        return { type: 'collect', amount };
    },

    applyUpdates: (node, updates) => {
        // Receiver doesn't store state updates from inputs currently
        return node;
    }
};

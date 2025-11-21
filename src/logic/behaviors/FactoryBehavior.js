export const FactoryBehavior = {
    /**
     * Calculates the production amount for a given tick.
     * @param {Object} node - The node data.
     * @param {number} now - Current timestamp.
     * @param {number} tickRate - The duration of a tick in ms.
     * @returns {number} The amount produced in this tick.
     */
    onTick: (node, now, tickRate) => {
        const baseRate = node.data.productionRate || 1;
        const isBoosting = node.data.boostEndTime && node.data.boostEndTime > now;
        const boost = isBoosting ? 2 : 1;
        const rate = baseRate * boost;

        // Rate is per second, so we adjust for the tick rate
        return rate / (1000 / tickRate);
    },

    /**
     * Gets the current production rate per second for display.
     * @param {Object} node - The node data.
     * @returns {number} The rate per second.
     */
    getProductionRate: (node) => {
        const baseRate = node.data.productionRate || 1;
        const isBoosting = node.data.boostEndTime && node.data.boostEndTime > Date.now();
        const boost = isBoosting ? 2 : 1;
        return baseRate * boost;
    },

    /**
     * Handles input received by the node.
     * @param {Object} node - The node data.
     * @param {string} targetHandle - The handle ID where input was received.
     * @param {number} amount - The amount of resource received.
     * @returns {Object|null} An object describing the state update, or null if no update.
     *                        Format: { type: 'boost' | 'upgrade', amount: number }
     */
    onReceive: (node, targetHandle, amount) => {
        if (targetHandle === 'boost-input') {
            return { type: 'boost', amount };
        } else if (targetHandle === 'upgrade-input') {
            return { type: 'upgrade', amount };
        }
        // Default behavior for factory if handle is unknown or main input (if it had one)
        // For now, factory doesn't process main input for production, only control inputs.
        return { type: 'boost', amount }; // Legacy fallback from original code
    },

    /**
     * Applies the updates to the node data.
     * @param {Object} node - The current node.
     * @param {Object} updates - Aggregated updates { boost: boolean, upgradeAmount: number }
     * @returns {Object} The new node data object (or same if no change).
     */
    applyUpdates: (node, updates) => {
        let newData = { ...node.data };
        let hasChanges = false;

        if (updates.boost) {
            const currentBoostEnd = node.data.boostEndTime || 0;
            if (currentBoostEnd < Date.now()) {
                newData.boostEndTime = Date.now() + 5000;
                hasChanges = true;
            }
        }

        if (updates.upgradeAmount > 0) {
            const currentRate = node.data.productionRate || 1;
            const upgradeCost = Math.floor(currentRate * 10);
            const currentProgress = node.data.upgradeProgress || 0;
            let newProgress = currentProgress + updates.upgradeAmount;

            if (newProgress >= upgradeCost) {
                // Level up!
                newData.productionRate = currentRate + 1;
                newData.upgradeProgress = newProgress - upgradeCost;
            } else {
                newData.upgradeProgress = newProgress;
            }
            hasChanges = true;
        }

        return hasChanges ? { ...node, data: newData } : node;
    }
};

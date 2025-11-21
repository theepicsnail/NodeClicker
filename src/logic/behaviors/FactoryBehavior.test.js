import { describe, it, expect, vi } from 'vitest';
import { FactoryBehavior } from './FactoryBehavior';

describe('FactoryBehavior', () => {
    describe('onTick', () => {
        it('should calculate production based on rate and tick rate', () => {
            const node = { data: { productionRate: 10 } }; // 10 per second
            const now = 1000;
            const tickRate = 100; // 100ms

            // 10 per second / 10 ticks per second = 1 per tick
            const production = FactoryBehavior.onTick(node, now, tickRate);
            expect(production).toBe(1);
        });

        it('should apply boost multiplier', () => {
            const now = 1000;
            const node = {
                data: {
                    productionRate: 10,
                    boostEndTime: now + 5000
                }
            };
            const tickRate = 100;

            // 10 * 2 (boost) = 20 per second => 2 per tick
            const production = FactoryBehavior.onTick(node, now, tickRate);
            expect(production).toBe(2);
        });

        it('should not apply boost if expired', () => {
            const now = 10000;
            const node = {
                data: {
                    productionRate: 10,
                    boostEndTime: now - 100 // Expired
                }
            };
            const tickRate = 100;

            const production = FactoryBehavior.onTick(node, now, tickRate);
            expect(production).toBe(1);
        });
    });

    describe('onReceive', () => {
        it('should return boost update for boost-input', () => {
            const result = FactoryBehavior.onReceive({}, 'boost-input', 1);
            expect(result).toEqual({ type: 'boost', amount: 1 });
        });

        it('should return upgrade update for upgrade-input', () => {
            const result = FactoryBehavior.onReceive({}, 'upgrade-input', 5);
            expect(result).toEqual({ type: 'upgrade', amount: 5 });
        });
    });

    describe('applyUpdates', () => {
        it('should apply boost update', () => {
            const node = { data: { boostEndTime: 0 } };
            const updates = { boost: true, upgradeAmount: 0 };

            // Mock Date.now
            const now = 1000;
            vi.spyOn(Date, 'now').mockReturnValue(now);

            const newNode = FactoryBehavior.applyUpdates(node, updates);
            expect(newNode.data.boostEndTime).toBe(now + 5000);
        });

        it('should accumulate upgrade progress', () => {
            const node = { data: { productionRate: 1, upgradeProgress: 0 } };
            const updates = { boost: false, upgradeAmount: 5 };

            const newNode = FactoryBehavior.applyUpdates(node, updates);
            expect(newNode.data.upgradeProgress).toBe(5);
            expect(newNode.data.productionRate).toBe(1);
        });

        it('should level up when progress reaches cost', () => {
            // Cost for rate 1 is 10
            const node = { data: { productionRate: 1, upgradeProgress: 8 } };
            const updates = { boost: false, upgradeAmount: 3 }; // Total 11

            const newNode = FactoryBehavior.applyUpdates(node, updates);
            expect(newNode.data.productionRate).toBe(2);
            expect(newNode.data.upgradeProgress).toBe(1); // 11 - 10 = 1
        });
    });

    describe('getProductionRate', () => {
        it('should return base rate when not boosting', () => {
            const node = { data: { productionRate: 5 } };
            expect(FactoryBehavior.getProductionRate(node)).toBe(5);
        });

        it('should return boosted rate when boosting', () => {
            const now = Date.now();
            const node = {
                data: {
                    productionRate: 5,
                    boostEndTime: now + 5000
                }
            };
            expect(FactoryBehavior.getProductionRate(node)).toBe(10);
        });
    });
});

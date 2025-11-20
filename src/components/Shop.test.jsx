import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Shop from './Shop';
import { useGame } from '../context/GameContext';

// Mock the useGame hook
vi.mock('../context/GameContext', () => ({
    useGame: vi.fn(),
}));

describe('Shop', () => {
    const mockAddNode = vi.fn();
    const mockAddResource = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders shop items', () => {
        useGame.mockReturnValue({
            resources: { clicks: 0 },
            addNode: mockAddNode,
            addResource: mockAddResource,
        });

        render(<Shop />);
        expect(screen.getByText('Shop')).toBeInTheDocument();
        expect(screen.getByText('Click Button (Free)')).toBeInTheDocument();
        expect(screen.getByText('Buy Factory (10)')).toBeInTheDocument();
    });

    it('allows buying a free button', () => {
        useGame.mockReturnValue({
            resources: { clicks: 0 },
            addNode: mockAddNode,
            addResource: mockAddResource,
        });

        render(<Shop />);
        const button = screen.getByText('Click Button (Free)');
        fireEvent.click(button);

        expect(mockAddNode).toHaveBeenCalledWith('buttonNode', expect.any(Object));
    });

    it('disables factory button when not enough clicks', () => {
        useGame.mockReturnValue({
            resources: { clicks: 5 },
            addNode: mockAddNode,
            addResource: mockAddResource,
        });

        render(<Shop />);
        const button = screen.getByText('Buy Factory (10)');
        expect(button).toBeDisabled();
    });

    it('enables factory button when enough clicks and handles purchase', () => {
        useGame.mockReturnValue({
            resources: { clicks: 15 },
            addNode: mockAddNode,
            addResource: mockAddResource,
        });

        render(<Shop />);
        const button = screen.getByText('Buy Factory (10)');
        expect(button).not.toBeDisabled();

        fireEvent.click(button);
        expect(mockAddResource).toHaveBeenCalledWith('clicks', -10);
        expect(mockAddNode).toHaveBeenCalledWith('factoryNode', expect.any(Object));
    });
});

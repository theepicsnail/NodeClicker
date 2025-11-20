import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ButtonNode from './ButtonNode';
import { useGame } from '../../context/GameContext';

// Mock dependencies
vi.mock('../../context/GameContext', () => ({
    useGame: vi.fn(),
}));

vi.mock('@xyflow/react', () => ({
    Handle: () => <div data-testid="handle" />,
    Position: { Right: 'right' },
}));

describe('ButtonNode', () => {
    const mockTriggerPulse = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        useGame.mockReturnValue({
            triggerPulse: mockTriggerPulse,
        });
    });

    it('renders correctly', () => {
        const data = { label: 'Test Button' };
        render(<ButtonNode id="1" data={data} />);
        expect(screen.getByText('Test Button')).toBeInTheDocument();
        expect(screen.getByText('Click')).toBeInTheDocument();
        expect(screen.getByTestId('handle')).toBeInTheDocument();
    });

    it('triggers pulse on click', () => {
        const data = { label: 'Test Button' };
        render(<ButtonNode id="1" data={data} />);
        const button = screen.getByText('Click');
        fireEvent.click(button);
        expect(mockTriggerPulse).toHaveBeenCalledWith('1', 1);
    });
});

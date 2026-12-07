import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getDataProvider } from '../repositories/DataProvider';

describe('Kineta Application Integration', () => {
  beforeEach(async () => {
    await getDataProvider().resetDemoData();
  });

  it('boots into Home Dashboard and navigates across primary pages', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Daily Activity Rings/i)).toBeInTheDocument();
    });

    // Navigate to Exercises and filter by search
    const exercisesNav = screen.getAllByRole('button', { name: /Exercises/i })[0];
    fireEvent.click(exercisesNav);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Search exercises/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Search exercises/i);
    fireEvent.change(searchInput, { target: { value: 'Goblet' } });
    expect(screen.getByText('Goblet Squat')).toBeInTheDocument();

    // Navigate to Discover and enroll in a program
    const discoverNav = screen.getAllByRole('button', { name: /Discover/i })[0];
    fireEvent.click(discoverNav);

    await waitFor(() => {
      expect(
        screen.getByText('4-Week Beginner Fitness Foundation'),
      ).toBeInTheDocument();
    });
  });
});

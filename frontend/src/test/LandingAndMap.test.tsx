import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../hooks/useAuth';
import { LandingPage } from '../pages/LandingPage';
import { getMapConfig } from '../services/map/mapProviderFactory';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('LandingPage and Geolocation handling', () => {
  it('renders hero headline, booking inputs, and service sections without dead branding', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText('Your City. Your Ride. Your Way.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bike Booking' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Auto Booking' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cab Booking' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book Your Ride/i })).toBeInTheDocument();
  });

  it('shows explicit error state when browser geolocation permission is denied', async () => {
    const mockGeo = {
      getCurrentPosition: vi.fn((_, errorCb) => {
        errorCb({ code: 1, PERMISSION_DENIED: 1, TIMEOUT: 3 });
      }),
    };
    Object.defineProperty(navigator, 'geolocation', {
      value: mockGeo,
      configurable: true,
    });

    renderWithProviders(<LandingPage />);
    const detectBtn = screen.getByTitle('Detect My Location');
    fireEvent.click(detectBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Location permission was denied/i)
      ).toBeInTheDocument();
    });
  });

  it('defaults to open-tiles map provider when no google key is configured', () => {
    const cfg = getMapConfig();
    expect(cfg.provider).toBe('open-tiles');
    expect(cfg.missingKeyError).toBeNull();
  });
});

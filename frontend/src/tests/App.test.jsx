import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { authService } from '../services/authService';

vi.mock('../services/authService', () => ({
  authService: {
    getCurrentUser: vi.fn(),
    fetchCsrfToken: vi.fn().mockResolvedValue('mock-csrf'),
    login: vi.fn(),
    logout: vi.fn().mockResolvedValue(),
    getHealth: vi.fn().mockResolvedValue({
      success: true,
      status: 'ok',
      database: 'connected',
    }),
  },
}));

function renderApp(initialEntries = ['/login']) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

describe('EmployeeHub Frontend Foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login page and validates email/password inputs', async () => {
    authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthenticated'));
    renderApp(['/login']);

    const signInHeading = await screen.findByText(/Sign in to your account/i);
    expect(signInHeading).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Please enter a valid company email address/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
    });
  });

  it('renders dashboard shell with live health status when authenticated', async () => {
    authService.getCurrentUser.mockResolvedValueOnce({
      id: 'user-1',
      email: 'admin@deshmukhinfrasolutions.in',
      role: 'ADMIN',
    });

    renderApp(['/dashboard']);

    expect(
      await screen.findByText(/Local Environment Status/i)
    ).toBeInTheDocument();
    expect(await screen.findByText('connected')).toBeInTheDocument();
    expect(screen.getByText(/Upcoming Modules/i)).toBeInTheDocument();
  });
});

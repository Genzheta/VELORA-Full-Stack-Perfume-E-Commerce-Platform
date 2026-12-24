import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../../app/providers/AuthProvider.jsx';
import { AppRoutes } from '../../../app/routes.jsx';
import { authService } from '../services/authService.js';

vi.mock('../services/authService.js', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn(),
    updateProfile: vi.fn(),
    listUsers: vi.fn(),
    getUserById: vi.fn(),
    updateUser: vi.fn(),
    deactivateUser: vi.fn(),
  },
}));

vi.mock('../../../services/socket.js', () => ({
  connectSocket: vi.fn(),
  disconnectSocket: vi.fn(),
  getSocket: vi.fn(() => ({ connected: false, connect: vi.fn(), disconnect: vi.fn() })),
}));

function renderApp(initialPath = '/login') {
  return render(
    <MemoryRouter
      initialEntries={[initialPath]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('M01 Authentication, Account & Admin Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
    authService.getCurrentUser.mockRejectedValue(new Error('Not authenticated'));
    authService.logout.mockResolvedValue(undefined);
  });

  it('validates registration fields before submitting', async () => {
    // Arrange
    const user = userEvent.setup();
    renderApp('/register');
    await screen.findByRole('heading', { name: /create account/i });

    // Act
    await user.click(screen.getByRole('button', { name: /create account/i }));

    // Assert
    expect(screen.getByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('rejects mismatched password confirmation during registration', async () => {
    // Arrange
    const user = userEvent.setup();
    renderApp('/register');
    await screen.findByRole('heading', { name: /create account/i });

    // Act
    await user.type(screen.getByLabelText(/full name/i), 'Amaya Perera');
    await user.type(screen.getByLabelText(/email address/i), 'amaya@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Password123!');
    await user.type(screen.getByLabelText(/confirm password/i), 'Different123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    // Assert
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('submits valid registration and navigates to login with confirmation', async () => {
    // Arrange
    const user = userEvent.setup();
    authService.register.mockResolvedValue({
      user: {
        id: '65f000000000000000000001',
        name: 'Amaya Perera',
        email: 'amaya@example.com',
        role: 'customer',
      },
      token: null,
    });
    renderApp('/register');
    await screen.findByRole('heading', { name: /create account/i });

    // Act
    await user.type(screen.getByLabelText(/full name/i), 'Amaya Perera');
    await user.type(screen.getByLabelText(/email address/i), 'Amaya@Example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Password123!');
    await user.type(screen.getByLabelText(/confirm password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    // Assert
    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        name: 'Amaya Perera',
        email: 'amaya@example.com',
        password: 'Password123!',
      });
    });
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByText(/your velora account is ready/i)).toBeInTheDocument();
  });

  it('displays server error on failed login', async () => {
    // Arrange
    const user = userEvent.setup();
    authService.login.mockRejectedValue(new Error('Invalid email or password.'));
    renderApp('/login');
    await screen.findByRole('heading', { name: /welcome back/i });

    // Act
    await user.type(screen.getByLabelText(/email address/i), 'amaya@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
  });

  it('allows customer to log in, update profile, and log out', async () => {
    // Arrange
    const user = userEvent.setup();
    const customerUser = {
      id: '65f000000000000000000001',
      name: 'Amaya Perera',
      email: 'amaya@example.com',
      role: 'customer',
      isActive: true,
      createdAt: '2026-12-20T09:00:00.000Z',
    };
    authService.login.mockResolvedValue({ user: customerUser, token: 'jwt-token' });
    authService.updateProfile.mockResolvedValue({
      ...customerUser,
      name: 'Amaya Silva',
    });

    renderApp('/login');
    await screen.findByRole('heading', { name: /welcome back/i });

    // Act: Login
    await user.type(screen.getByLabelText(/email address/i), 'amaya@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    // Assert: Profile page rendered, Admin nav hidden for customer
    expect(await screen.findByRole('heading', { name: /your velora profile/i })).toBeInTheDocument();
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(screen.getByText('Active Account')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^admin$/i })).not.toBeInTheDocument();

    // Act: Update name
    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Amaya Silva');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    // Assert: Profile updated
    await waitFor(() => {
      expect(authService.updateProfile).toHaveBeenCalledWith({ name: 'Amaya Silva' });
    });
    expect(await screen.findByText(/your profile has been updated/i)).toBeInTheDocument();

    // Act: Logout
    await user.click(screen.getByRole('button', { name: /sign out/i }));
    await waitFor(() => {
      expect(authService.logout).toHaveBeenCalled();
    });
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('blocks customers from accessing the admin dashboard', async () => {
    // Arrange
    window.localStorage.setItem('velora_access_token', 'customer-jwt');
    authService.getCurrentUser.mockResolvedValue({
      id: '65f000000000000000000001',
      name: 'Amaya Perera',
      email: 'amaya@example.com',
      role: 'customer',
      isActive: true,
    });

    // Act
    renderApp('/admin');

    // Assert
    expect(
      await screen.findByRole('heading', { name: /administrator access required/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/access restricted \(403\)/i);
  });

  it('renders admin dashboard and supports user management deactivation', async () => {
    // Arrange
    const user = userEvent.setup();
    window.localStorage.setItem('velora_access_token', 'admin-jwt');
    const adminUser = {
      id: '65f000000000000000000099',
      name: 'Nadeesha Fernando',
      email: 'admin@velora.lk',
      role: 'admin',
      isActive: true,
    };
    const managedCustomer = {
      id: '65f000000000000000000002',
      name: 'Kasun Jayawardena',
      email: 'kasun@example.com',
      role: 'customer',
      isActive: true,
      createdAt: '2026-12-21T10:00:00.000Z',
    };

    authService.getCurrentUser.mockResolvedValue(adminUser);
    authService.listUsers.mockResolvedValue({
      items: [adminUser, managedCustomer],
      total: 2,
      page: 1,
      limit: 10,
    });
    authService.deactivateUser.mockResolvedValue({
      ...managedCustomer,
      isActive: false,
    });

    // Act: Open Admin Dashboard
    renderApp('/admin');
    expect(await screen.findByRole('heading', { name: /velora admin dashboard/i })).toBeInTheDocument();
    expect(screen.getByText('Users & Permissions')).toBeInTheDocument();
    expect(screen.getByText('Product Catalogue')).toBeInTheDocument();
    expect(screen.getByText('Orders & Delivery')).toBeInTheDocument();
    expect(screen.getByText('Payment Records')).toBeInTheDocument();
    expect(screen.getByText('Review Moderation')).toBeInTheDocument();

    // Act: Navigate to User Management and deactivate customer
    await user.click(screen.getByRole('link', { name: /manage users/i }));
    expect(await screen.findByRole('heading', { name: /user management/i })).toBeInTheDocument();
    expect(await screen.findByText('kasun@example.com')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /deactivate/i }));

    // Assert
    await waitFor(() => {
      expect(authService.deactivateUser).toHaveBeenCalledWith('65f000000000000000000002');
    });
    expect(await screen.findByText(/kasun jayawardena has been deactivated/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected account and admin routes to login', async () => {
    // Arrange & Act
    const { unmount } = renderApp('/account');

    // Assert
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    unmount();

    // Act
    renderApp('/admin');

    // Assert
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('allows admin to inspect and update a user through the management modal', async () => {
    // Arrange
    const user = userEvent.setup();
    window.localStorage.setItem('velora_access_token', 'admin-jwt');
    const adminUser = {
      id: '65f000000000000000000099',
      name: 'Nadeesha Fernando',
      email: 'admin@velora.lk',
      role: 'admin',
      isActive: true,
    };
    const customerUser = {
      id: '65f000000000000000000003',
      name: 'Dilshan Perera',
      email: 'dilshan@example.com',
      role: 'customer',
      isActive: true,
      createdAt: '2026-12-22T08:00:00.000Z',
      updatedAt: '2026-12-22T08:00:00.000Z',
    };

    authService.getCurrentUser.mockResolvedValue(adminUser);
    authService.listUsers.mockResolvedValue({
      items: [customerUser],
      total: 1,
      page: 1,
      limit: 10,
    });
    authService.getUserById.mockResolvedValue(customerUser);
    authService.updateUser.mockResolvedValue({
      ...customerUser,
      role: 'admin',
    });

    // Act
    renderApp('/admin/users');
    expect(await screen.findByText('dilshan@example.com')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /manage/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/account role/i), 'admin');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    // Assert
    await waitFor(() => {
      expect(authService.updateUser).toHaveBeenCalledWith('65f000000000000000000003', {
        name: 'Dilshan Perera',
        role: 'admin',
        isActive: true,
      });
    });
    expect(await screen.findByText(/updated account for dilshan perera/i)).toBeInTheDocument();
  });
});

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { authService } from '../../features/auth/services/authService.js';
import { getStoredToken, setStoredToken, setUnauthorizedHandler } from '../../services/apiClient.js';
import { connectSocket, disconnectSocket } from '../../services/socket.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    disconnectSocket();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      // Attempt cookie-based session recovery only if no token is present,
      // and treat 401/network failure silently during initial boot.
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch {
        setUser(null);
      } finally {
        setIsInitializing(false);
      }
      return;
    }

    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      connectSocket();
    } catch {
      clearSession();
    } finally {
      setIsInitializing(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    setAuthError(null);
    const { user: loggedInUser } = await authService.login(credentials);
    setUser(loggedInUser);
    connectSocket();
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    setAuthError(null);
    const { user: registeredUser } = await authService.register(details);
    // If registration issues a token/session immediately, persist the signed-in user
    if (registeredUser && getStoredToken()) {
      setUser(registeredUser);
      connectSocket();
    }
    return registeredUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (updates) => {
    const updatedUser = await authService.updateProfile(updates);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isInitializing,
      authError,
      login,
      register,
      logout,
      updateProfile,
      refreshUser,
      setUser,
    }),
    [user, isInitializing, authError, login, register, logout, updateProfile, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

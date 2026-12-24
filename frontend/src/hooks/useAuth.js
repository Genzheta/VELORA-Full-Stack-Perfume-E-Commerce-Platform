import { useContext } from 'react';
import { AuthContext } from '../app/providers/AuthContext.js';

/**
 * Shared authentication hook (M01 contract).
 * Provides: user, isAuthenticated, isAdmin, isInitializing, login, register, logout, updateProfile, refreshUser.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

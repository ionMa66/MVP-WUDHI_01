import { useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';

export const useAuth = () => {
  const { isAuthenticated, user, profile, loading, login, signup, logout, checkAuthStatus } =
    useAuthStore();

  const signIn = useCallback(
    async (email: string, password: string) => {
      return await login(email, password);
    },
    [login]
  );

  const signUp = useCallback(
    async (email: string, password: string, username: string, role: 'seller' | 'buyer') => {
      return await signup(email, password, username, role);
    },
    [signup]
  );

  const signOut = useCallback(async () => {
    return await logout();
  }, [logout]);

  const checkStatus = useCallback(async () => {
    await checkAuthStatus();
  }, [checkAuthStatus]);

  return {
    isAuthenticated,
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    checkStatus,
  };
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { signUp, signIn, signOut, getCurrentUser, onAuthStateChange } from '@/services/auth.service';
import { getUserStore } from '@/services/seller.service';
import type { User, Store } from '@/domain/schemas';
import { normalizeStore } from '@/domain/validators';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  profile: any | null;
  store: Store | null;
  loading: boolean;
  initialized: boolean;  // FIX1: Global app initialization flag
  appInitializing: boolean;  // FIX1: App is currently initializing
  login: (email: string, password: string) => Promise<{ error: Error | null }>;
  signup: (email: string, password: string, username: string, role: 'seller' | 'buyer') => Promise<{ error: Error | null }>;
  logout: () => Promise<{ error: Error | null }>;
  setUser: (user: User | null) => void;
  setProfile: (profile: any | null) => void;
  setStore: (store: Store | null) => void;
  fetchStore: (userId: string) => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  initAuthListener: () => void;
  init: () => Promise<void>;
  _unsubscribe?: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      profile: null,
      store: null,
      loading: false,
      initialized: false,  // FIX1: Start as not initialized
      appInitializing: false,  // FIX1: Start as not initializing
      _unsubscribe: undefined,

      login: async (email: string, password: string) => {
        set({ loading: true });
        try {
          const result = await signIn(email, password);
          if (result.error) {
            set({ loading: false });
            return { error: result.error };
          }

          const userData: User = {
            id: result.user.id,
            name: result.user.email?.split('@')[0] || 'User',
            email: result.user.email || '',
            storeName: '',
            storeCategory: '',
            role: result.profile?.role || 'customer',
          };

          set({
            isAuthenticated: true,
            user: userData,
            profile: result.profile,
            loading: false,
          });

          // Always fetch store after login to keep auth/store in sync
          await get().fetchStore(result.user.id);

          // If profile did not provide a seller role but the user has a store, infer seller role
          if (get().store && userData.role !== 'seller') {
            set({
              user: {
                ...userData,
                role: 'seller',
              },
            });
          }

          return { error: null };
        } catch (error) {
          set({ loading: false });
          return { error: error instanceof Error ? error : new Error('Login failed') };
        }
      },

      signup: async (email: string, password: string, username: string, role: 'seller' | 'buyer') => {
        set({ loading: true });
        console.log('🔐 SIGNUP: Starting signup...', { email, username, role });
        try {
          const result = await signUp(email, password, username, role === 'seller' ? 'seller' : 'customer');
          if (result.error) {
            console.error('🔐 SIGNUP: Auth error', result.error);
            set({ loading: false });
            return { error: result.error };
          }

          console.log('🔐 SIGNUP: Auth user created', result.user.id);

          const userData: User = {
            id: result.user.id,
            name: username,
            email: email,
            storeName: '',
            storeCategory: '',
            role: role === 'seller' ? 'seller' : 'customer',
          };

          set({
            isAuthenticated: true,
            user: userData,
            profile: { id: result.user.id, username, role, email },
            loading: false,
            store: null, // ✅ DO NOT create store here
          });

          // 🚨 REMOVED: Auto-store creation
          // Sellers will create store in StoreSetupPage explicitly
          // This ensures they set up their store properly

          console.log('✅ SIGNUP: Complete (no store yet)', { user: userData });
          return { error: null };
        } catch (error) {
          console.error('🔐 SIGNUP: Catch error', error);
          set({ loading: false });
          return { error: error instanceof Error ? error : new Error('Signup failed') };
        }
      },

      logout: async () => {
        set({ loading: true });

        try {
          const result = await signOut();
          if (result.error) {
            console.warn('🔐 [logout] Sign out returned error, preserving local auth state', result.error);
            set({ loading: false });
            return { error: result.error };
          }

          set({
            isAuthenticated: false,
            user: null,
            profile: null,
            store: null,
            loading: false,
            appInitializing: false,
            initialized: true,
          });

          return { error: null };
        } catch (error) {
          const logoutError = error instanceof Error ? error : new Error('Logout failed');
          console.error('🔐 [logout] Exception during sign out', logoutError);
          set({ loading: false });
          return { error: logoutError };
        }
      },

      setUser: (user: User | null) => {
        set({ user, isAuthenticated: user !== null });
      },

      setProfile: (profile: any | null) => {
        set({ profile });
      },

      setStore: (store: Store | null) => {
        set({ store });
      },

      fetchStore: async (userId: string) => {
        try {
          if (!userId) {
            console.warn('🏪 [fetchStore] No userId provided');
            set({ store: null });
            return;
          }

          console.log('🏪 [fetchStore] Loading store for user:', userId);
          const result = await getUserStore(userId);
          if (result.error) {
            console.error('🏪 [fetchStore] Error fetching store:', result.error);
            set({ store: null });
            return;
          }

          if (!result.data) {
            console.log('🏪 [fetchStore] No store found for user:', userId);
            set({ store: null });
            return;
          }

          const store = normalizeStore(result.data);
          set({ store });
          console.log('🏪 [fetchStore] Store loaded:', store.id);
        } catch (error) {
          console.error('🏪 [fetchStore] Exception:', error);
          set({ store: null });
        }
      },

      checkAuthStatus: async () => {
        // FIX1: Set appInitializing to true at start
        set({ loading: true, appInitializing: true });
        console.log('🔐 [checkAuthStatus] Checking authentication status...');
        try {
          const result = await getCurrentUser();
          if (result.user) {
            console.log('🔐 [checkAuthStatus] User found:', result.user.id);
            console.log('🔐 [checkAuthStatus] Profile:', result.profile);
            
            const userData: User = {
              id: result.user.id,
              name: result.profile?.username || result.user.email?.split('@')[0] || 'User',
              email: result.user.email || '',
              storeName: '',
              storeCategory: '',
              role: result.profile?.role || 'customer',
            };

            set({
              isAuthenticated: true,
              user: userData,
              profile: result.profile,
              loading: false,
            });

            // Always attempt to fetch store after auth is confirmed
            console.log('🔐 [checkAuthStatus] Fetching store after auth');
            await get().fetchStore(result.user.id);

            if (get().store && userData.role !== 'seller') {
              set({
                user: {
                  ...userData,
                  role: 'seller',
                },
              });
            }
            
            // FIX1: Set initialized = true when auth is complete
            set({ initialized: true, appInitializing: false });
          } else {
            console.log('🔐 [checkAuthStatus] No user found - not authenticated');
            set({
              isAuthenticated: false,
              user: null,
              profile: null,
              store: null,
              initialized: true,  // FIX1: Also set initialized when confirmed not logged in
              appInitializing: false,
            });
          }
        } catch (error) {
          set({
            isAuthenticated: false,
            user: null,
            profile: null,
            initialized: true,  // FIX1: Set initialized even on error
            appInitializing: false,
          });
        } finally {
          set({ loading: false });
        }
      },

      initAuthListener: () => {
        const currentUnsubscribe = get()._unsubscribe;
        if (typeof currentUnsubscribe === 'function') {
          currentUnsubscribe();
        }

        const unsubscribe = onAuthStateChange(async (user: any, profile: any) => {
          if (user) {
            const userData: User = {
              id: user.id,
              name: profile?.username || user.email?.split('@')[0] || 'User',
              email: user.email || '',
              storeName: '',
              storeCategory: '',
              role: profile?.role || 'customer',
            };

            set({
              isAuthenticated: true,
              user: userData,
              profile: profile,
            });

            await get().fetchStore(user.id);

            if (get().store && userData.role !== 'seller') {
              set({
                user: {
                  ...userData,
                  role: 'seller',
                },
              });
            }
          } else {
            set({
              isAuthenticated: false,
              user: null,
              profile: null,
              store: null,
            });
          }
        });

        set({ _unsubscribe: unsubscribe });
      },

      init: async () => {
        await get().checkAuthStatus();
        get().initAuthListener();
      },
    }),
    {
      name: 'wudhi-auth',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
        store: state.store,
      }),
    }
  )
);


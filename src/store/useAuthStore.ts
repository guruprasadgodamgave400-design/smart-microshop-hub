import { create } from 'zustand';
import { AuthService } from '../lib/auth';
import type { User, Store } from '../lib/db';

interface AuthState {
  user: User | null;
  store: Store | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  sendOtp: (phone: string) => Promise<string>;
  verifyOtp: (phone: string, otp: string, requestId: string) => Promise<void>;
  completeOnboarding: (shopData: Omit<Store, 'id' | 'userId' | 'onboardingComplete' | 'subscriptionTier' | 'createdAt'>) => Promise<void>;
  checkSession: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  store: null,
  token: localStorage.getItem('auth_token'),
  isAuthenticated: false,
  isLoading: false,
  error: null,

  sendOtp: async (phone: string) => {
    set({ isLoading: true, error: null });
    try {
      const requestId = await AuthService.sendOtp(phone);
      set({ isLoading: false });
      return requestId;
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Failed to send OTP' });
      throw err;
    }
  },

  verifyOtp: async (phone: string, otp: string, requestId: string) => {
    set({ isLoading: true, error: null });
    try {
      const { user, store, token } = await AuthService.verifyOtp(phone, otp, requestId);
      set({
        user,
        store: store || null,
        token,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'OTP verification failed' });
      throw err;
    }
  },

  completeOnboarding: async (shopData) => {
    set({ isLoading: true, error: null });
    try {
      const store = await AuthService.completeOnboarding(shopData);
      set({ store, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Onboarding failed' });
      throw err;
    }
  },

  checkSession: async () => {
    set({ isLoading: true, error: null });
    try {
      const session = await AuthService.checkSession();
      if (session) {
        set({
          user: session.user,
          store: session.store || null,
          isAuthenticated: true,
          isLoading: false
        });
      } else {
        set({ isAuthenticated: false, isLoading: false });
      }
    } catch (err: any) {
      set({ isAuthenticated: false, isLoading: false, error: err.message });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await AuthService.logout();
    } catch (err) {
      console.warn('Backend logout failed, proceeding locally.');
    }
    set({
      user: null,
      store: null,
      token: null,
      isAuthenticated: false,
      isLoading: false
    });
  },

  clearError: () => set({ error: null })
}));

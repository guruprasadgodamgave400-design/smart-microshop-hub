import { db, type User, type Store } from './db';
import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export class AuthService {
  // Simulates sending OTP to phone number
  public static async sendOtp(phone: string): Promise<string> {
    try {
      const response = await axios.post(`${apiBaseUrl}/auth/login`, { phone }, { timeout: 3000 });
      if (response.data.success) {
        return response.data.data.requestId;
      }
    } catch (err) {
      console.warn('Backend login unavailable, simulating OTP send.');
    }
    // Simulate locally
    return `req_mock_${Math.random().toString(36).substring(2, 10)}`;
  }

  // Verifies OTP and returns user & store details
  public static async verifyOtp(phone: string, otp: string, requestId: string): Promise<{
    user: User;
    store?: Store;
    token: string;
  }> {
    try {
      const response = await axios.post(`${apiBaseUrl}/auth/verify-otp`, { phone, otp, requestId }, { timeout: 3000 });
      if (response.data.success) {
        const { user, store, accessToken } = response.data.data;
        
        // Save locally
        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('auth_user_id', user.id);
        
        // Cache in IndexedDB
        await db.users.put(user);
        if (store) {
          await db.stores.put(store);
        }
        
        return { user, store, token: accessToken };
      }
    } catch (err) {
      console.warn('Backend verification unavailable, simulating verification.');
    }

    // Offline / Mock fallback verification
    if (otp !== '123456' && otp !== '111111') {
      throw new Error('Invalid OTP. Use 123456 for demo.');
    }

    // Check if user exists in local IndexedDB
    let localUser = await db.users.where('phone').equals(phone).first();
    let localStore: Store | undefined;

    if (!localUser) {
      // Create new mock user
      localUser = {
        id: `usr_${Math.random().toString(36).substring(2, 10)}`,
        phone,
        name: 'Demo Owner',
        isActive: true,
        preferredLanguage: 'en',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await db.users.put(localUser);
    } else {
      localStore = await db.stores.where('userId').equals(localUser.id).first();
    }

    const token = `jwt_mock_${Math.random().toString(36).substring(2, 10)}`;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user_id', localUser.id);

    return { user: localUser, store: localStore, token };
  }

  // Completes shop onboarding
  public static async completeOnboarding(shopData: Omit<Store, 'id' | 'userId' | 'onboardingComplete' | 'subscriptionTier' | 'createdAt'>): Promise<Store> {
    const userId = localStorage.getItem('auth_user_id');
    if (!userId) throw new Error('Unauthenticated');

    const newStore: Store = {
      ...shopData,
      id: `store_${Math.random().toString(36).substring(2, 10)}`,
      userId,
      onboardingComplete: true,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString()
    };

    try {
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(`${apiBaseUrl}/auth/onboarding`, newStore, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 3000
      });
      if (response.data.success) {
        const store = response.data.data.store;
        await db.stores.put(store);
        return store;
      }
    } catch (err) {
      console.warn('Backend onboarding unavailable, saving locally.');
    }

    // Save locally
    await db.stores.put(newStore);
    
    // Create default settings
    const defaultSettings = [
      { id: `set_cur_${newStore.id}`, storeId: newStore.id, key: 'currency', value: 'INR', updatedAt: new Date().toISOString() },
      { id: `set_lang_${newStore.id}`, storeId: newStore.id, key: 'language', value: 'en', updatedAt: new Date().toISOString() },
      { id: `set_tax_${newStore.id}`, storeId: newStore.id, key: 'taxConfig', value: { gstEnabled: true, inclusive: true }, updatedAt: new Date().toISOString() },
      { id: `set_print_${newStore.id}`, storeId: newStore.id, key: 'printerConfig', value: { width: '80mm', connection: 'bluetooth' }, updatedAt: new Date().toISOString() }
    ];
    
    for (const setting of defaultSettings) {
      await db.settings.put(setting);
    }

    return newStore;
  }

  // Logs out user
  public static async logout(): Promise<void> {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        await axios.post(`${apiBaseUrl}/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 2000
        });
      } catch (err) {
        console.warn('Backend logout failed or offline.');
      }
    }
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user_id');
  }

  // Restores user session if token exists
  public static async checkSession(): Promise<{ user: User; store?: Store } | null> {
    const token = localStorage.getItem('auth_token');
    const userId = localStorage.getItem('auth_user_id');
    
    if (!token || !userId) return null;

    try {
      // Try to fetch profile from server
      const response = await axios.get(`${apiBaseUrl}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 3000
      });
      if (response.data.success) {
        const { user, store } = response.data.data;
        await db.users.put(user);
        if (store) await db.stores.put(store);
        return { user, store };
      }
    } catch (err) {
      console.warn('Backend profile fetch failed. Restoring from IndexedDB cache.');
    }

    // Restore from IndexedDB
    const user = await db.users.get(userId);
    if (!user) return null;

    const store = await db.stores.where('userId').equals(userId).first();
    return { user, store };
  }
}

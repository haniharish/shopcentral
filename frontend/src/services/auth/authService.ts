import { APP_CONFIG, STORAGE_KEYS } from '@/constants';
import { apiClient } from '@/services/api/client';
import {
  getMockDb,
  saveMockDb,
  simulateMockLatency,
  type MockUserRecord,
} from '@/services/mock/mockDb';
import type {
  Address,
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  ProfileUpdatePayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '@/types';
import { removeStorage, writeStorage } from '@/utils';

function sanitizeUser(record: MockUserRecord): User {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    role: record.role,
    createdAt: record.createdAt,
    avatarUrl: record.avatarUrl,
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
      if (data.token) {
        window.sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      }
      return data;
    }

    await simulateMockLatency(260);
    const db = getMockDb();
    const matched = db.users.find(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase(),
    );

    if (!matched || matched.passwordHash !== payload.password) {
      throw {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password. Please verify your credentials.',
      };
    }

    const user = sanitizeUser(matched);
    writeStorage(STORAGE_KEYS.MOCK_SESSION_USER, user);
    return { user, message: 'Signed in successfully.' };
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
      if (data.token) {
        window.sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, data.token);
      }
      return data;
    }

    await simulateMockLatency(300);
    const db = getMockDb();
    const emailNormalized = payload.email.trim().toLowerCase();

    if (db.users.some((u) => u.email.toLowerCase() === emailNormalized)) {
      throw {
        status: 409,
        code: 'EMAIL_EXISTS',
        message: 'An account with this email address already exists.',
      };
    }

    const newRecord: MockUserRecord = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: emailNormalized,
      phone: payload.phone?.trim() || undefined,
      role: 'CUSTOMER',
      createdAt: new Date().toISOString(),
      passwordHash: payload.password,
    };

    const nextDb = {
      ...db,
      users: [...db.users, newRecord],
      addressesByUserId: {
        ...db.addressesByUserId,
        [newRecord.id]: [],
      },
    };
    saveMockDb(nextDb);

    const user = sanitizeUser(newRecord);
    writeStorage(STORAGE_KEYS.MOCK_SESSION_USER, user);
    return { user, message: 'Account created successfully.' };
  },

  async getCurrentUser(): Promise<User> {
    if (!APP_CONFIG.useMockApi) {
      const token = window.sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) {
        throw new Error('No active session');
      }
      const { data } = await apiClient.get<User>('/auth/me');
      return data;
    }

    await simulateMockLatency(120);
    throw new Error('No active session');
  },

  async logout(): Promise<void> {
    if (!APP_CONFIG.useMockApi) {
      try {
        await apiClient.post('/auth/logout');
      } finally {
        window.sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      }
      return;
    }
    removeStorage(STORAGE_KEYS.MOCK_SESSION_USER);
  },

  async requestPasswordReset(payload: ForgotPasswordPayload): Promise<{ message: string }> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', payload);
      return data;
    }

    await simulateMockLatency(260);
    return {
      message:
        'If an account matches this email, password reset instructions would be dispatched by the backend mail service.',
    };
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload);
      return data;
    }

    await simulateMockLatency(260);
    return {
      message: 'Password reset flow validated in demo mode. Connect backend endpoint to persist.',
    };
  },

  async updateProfile(userId: string, payload: ProfileUpdatePayload): Promise<User> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.put<User>('/users/me', payload);
      return data;
    }

    await simulateMockLatency(220);
    const db = getMockDb();
    const index = db.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new Error('Account not found');
    }

    const updatedRecord: MockUserRecord = {
      ...db.users[index],
      fullName: payload.fullName.trim(),
      phone: payload.phone?.trim() || undefined,
    };
    const nextUsers = [...db.users];
    nextUsers[index] = updatedRecord;
    saveMockDb({ ...db, users: nextUsers });

    const sanitized = sanitizeUser(updatedRecord);
    writeStorage(STORAGE_KEYS.MOCK_SESSION_USER, sanitized);
    return sanitized;
  },

  async getAddresses(userId: string): Promise<Address[]> {
    if (!APP_CONFIG.useMockApi) {
      const { data } = await apiClient.get<Address[]>('/users/me/addresses');
      return data;
    }

    await simulateMockLatency(120);
    const db = getMockDb();
    return db.addressesByUserId[userId] ?? [];
  },

  async saveAddress(
    userId: string,
    address: Omit<Address, 'id'> & { id?: string },
  ): Promise<Address[]> {
    if (!APP_CONFIG.useMockApi) {
      if (address.id) {
        await apiClient.put<Address>(
          `/users/me/addresses/${encodeURIComponent(address.id)}`,
          address,
        );
      } else {
        await apiClient.post<Address>('/users/me/addresses', address);
      }
      const { data } = await apiClient.get<Address[]>('/users/me/addresses');
      return data;
    }

    await simulateMockLatency(180);
    const db = getMockDb();
    const existing = db.addressesByUserId[userId] ?? [];
    const targetId = address.id || `addr-${Date.now()}`;

    let nextList: Address[];
    if (address.id) {
      nextList = existing.map((item) =>
        item.id === address.id ? { ...address, id: targetId } : item,
      );
    } else {
      nextList = [...existing, { ...address, id: targetId }];
    }

    if (address.isDefault || nextList.length === 1) {
      nextList = nextList.map((item) => ({
        ...item,
        isDefault: item.id === targetId,
      }));
    }

    saveMockDb({
      ...db,
      addressesByUserId: {
        ...db.addressesByUserId,
        [userId]: nextList,
      },
    });
    return nextList;
  },

  async deleteAddress(userId: string, addressId: string): Promise<Address[]> {
    if (!APP_CONFIG.useMockApi) {
      await apiClient.delete(`/users/me/addresses/${encodeURIComponent(addressId)}`);
      const { data } = await apiClient.get<Address[]>('/users/me/addresses');
      return data;
    }

    await simulateMockLatency(160);
    const db = getMockDb();
    const existing = db.addressesByUserId[userId] ?? [];
    let nextList = existing.filter((item) => item.id !== addressId);
    if (nextList.length > 0 && !nextList.some((a) => a.isDefault)) {
      nextList = nextList.map((item, idx) => ({ ...item, isDefault: idx === 0 }));
    }

    saveMockDb({
      ...db,
      addressesByUserId: {
        ...db.addressesByUserId,
        [userId]: nextList,
      },
    });
    return nextList;
  },
};

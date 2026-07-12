'use client';

import { API_BASE_URL, ApiError } from './api';

const ACCESS_TOKEN_KEY = 'bp_admin_access_token';
const REFRESH_TOKEN_KEY = 'bp_admin_refresh_token';

export const tokenStore = {
  getAccess: () => (typeof window === 'undefined' ? null : localStorage.getItem(ACCESS_TOKEN_KEY)),
  getRefresh: () => (typeof window === 'undefined' ? null : localStorage.getItem(REFRESH_TOKEN_KEY)),
  set: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    tokenStore.clear();
    return null;
  }

  const json = await res.json();
  tokenStore.set(json.data.accessToken, json.data.refreshToken);
  return json.data.accessToken;
}

interface AdminFetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  isFormData?: boolean;
}

export async function adminFetch<T>(path: string, options: AdminFetchOptions = {}): Promise<T> {
  const { params, isFormData, ...init } = options;
  let url = `${API_BASE_URL}${path}`;

  if (params) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') search.append(key, String(value));
    });
    const qs = search.toString();
    if (qs) url += `?${qs}`;
  }

  const doFetch = async (token: string | null) => {
    const headers: HeadersInit = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    };
    return fetch(url, { ...init, headers, cache: 'no-store' });
  };

  let token = tokenStore.getAccess();
  let res = await doFetch(token);

  if (res.status === 401 && tokenStore.getRefresh()) {
    token = await refreshAccessToken();
    if (token) {
      res = await doFetch(token);
    }
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(json?.message || 'Something went wrong', res.status);
  }

  return json;
}

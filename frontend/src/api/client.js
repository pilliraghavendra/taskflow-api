const API_URL = import.meta.env.VITE_API_URL || '/api';

const STORAGE_KEYS = {
  accessToken: 'taskflow_access_token',
  refreshToken: 'taskflow_refresh_token',
  user: 'taskflow_user',
};

export const tokenStorage = {
  getAccess: () => localStorage.getItem(STORAGE_KEYS.accessToken),
  getRefresh: () => localStorage.getItem(STORAGE_KEYS.refreshToken),
  getUser: () => {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  },
  setSession({ accessToken, refreshToken, user }) {
    localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
    localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(STORAGE_KEYS.accessToken);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
    localStorage.removeItem(STORAGE_KEYS.user);
  },
};

let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const body = await res.json();
  if (!res.ok) {
    tokenStorage.clear();
    throw new Error(body.message || 'Session expired');
  }

  const { accessToken, refreshToken: newRefresh } = body.data;
  const user = tokenStorage.getUser();
  tokenStorage.setSession({
    accessToken,
    refreshToken: newRefresh,
    user,
  });
  return accessToken;
}

async function getValidAccessToken() {
  const token = tokenStorage.getAccess();
  if (token) return token;
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { auth = true, body, headers = {}, ...rest } = options;

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (auth) {
    const token = await getValidAccessToken();
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (auth && res.status === 401) {
    try {
      const newToken = await refreshAccessToken();
      reqHeaders.Authorization = `Bearer ${newToken}`;
      res = await fetch(`${API_URL}${path}`, {
        ...rest,
        headers: reqHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      tokenStorage.clear();
      window.location.href = '/login';
      throw new Error('Session expired');
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = data.status || res.status;
    err.code = data.code;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    }),
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      auth: false,
      body: payload,
    }),
  logout: () =>
    apiRequest('/auth/logout', {
      method: 'POST',
      body: { refreshToken: tokenStorage.getRefresh() },
    }).catch(() => {}),
};

export const tasksApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v != null) query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/tasks${qs ? `?${qs}` : ''}`);
  },
  get: (id) => apiRequest(`/tasks/${id}`),
  create: (payload) => apiRequest('/tasks', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/tasks/${id}`, { method: 'PUT', body: payload }),
  updateStatus: (id, status) =>
    apiRequest(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }),
  delete: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
};

export const usersApi = {
  list: () => apiRequest('/users'),
  create: (payload) => apiRequest('/users', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/users/${id}`, { method: 'PUT', body: payload }),
  delete: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
};

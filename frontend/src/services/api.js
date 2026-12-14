let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

async function request(path, options = {}) {
  const { headers, ...rest } = options;
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...rest,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (
      res.status === 401 &&
      !path.startsWith('/api/auth/login') &&
      !path.startsWith('/api/auth/register') &&
      !path.startsWith('/api/auth/me')
    ) {
      unauthorizedHandler?.();
    }
    const error = new Error(data.message || data.error || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  register: (body) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getMe: () => request('/api/auth/me'),
  getCategories: () => request('/api/categories'),
  getBooks: (query = '') => {
    const trimmed = query.trim();
    return request(trimmed ? `/api/books?q=${encodeURIComponent(trimmed)}` : '/api/books');
  },
  createBook: (body) =>
    request('/api/books', { method: 'POST', body: JSON.stringify(body) }),
  updateBook: (id, body) =>
    request(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBook: (id) => request(`/api/books/${id}`, { method: 'DELETE' }),
  getLoans: () => request('/api/loans'),
  issueLoan: (body) =>
    request('/api/loans', { method: 'POST', body: JSON.stringify(body) }),
  getLoanCharge: (id) => request(`/api/loans/${id}/charge`),
  returnLoan: (id) => request(`/api/loans/${id}/return`, { method: 'PUT' }),
  getStats: () => request('/api/stats'),
  getMembers: () => request('/api/members'),
};

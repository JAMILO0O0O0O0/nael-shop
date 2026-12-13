// src/api.js
// Change this to your InfinityFree subdomain in production.
// In dev, it can stay as the local PHP path or absolute URL.
const BASE_URL = import.meta.env.VITE_API_URL || ''

export function getAdminToken() {
  return localStorage.getItem('nael_admin_token') || ''
}
export function setAdminToken(token) {
  if (token) localStorage.setItem('nael_admin_token', token)
  else localStorage.removeItem('nael_admin_token')
}

async function request(path, { method = 'GET', body = null, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) headers['X-Admin-Token'] = getAdminToken()

  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export const api = {
  // Categories
  listCategories: () => request('/api/categories.php'),
  createCategory: (name) => request('/api/categories.php', { method: 'POST', auth: true, body: { name } }),
  deleteCategory: (id, moveTo = '') => request('/api/categories.php', { method: 'DELETE', auth: true, body: { id, move_to: moveTo } }),

  // Products
  listProducts: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.category && params.category !== 'all') qs.set('category', params.category)
    if (params.q) qs.set('q', params.q)
    if (params.page) qs.set('page', params.page)
    if (params.per_page) qs.set('per_page', params.per_page)
    const s = qs.toString()
    return request('/api/products.php' + (s ? `?${s}` : ''))
  },
  createProduct: (payload) => request('/api/product_create.php', { method: 'POST', auth: true, body: payload }),
  updateProduct: (payload) => request('/api/product_update.php', { method: 'PUT', auth: true, body: payload }),

  // Auth
  login: (username, password) => request('/api/auth.php', { method: 'POST', body: { username, password } }),
}
import axios from 'axios'

// Usar variable de entorno si está disponible, sino usar el proxy de Vite
const baseURL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    const message = data?.error || data?.message || error.message || 'Error desconocido'
    return Promise.reject(new Error(message))
  }
)

// Servicios de Clientes
export const clientService = {
  create: (data) => api.post('/clients', data),
  getAll: (search = '') => api.get(`/clients${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getById: (id) => api.get(`/clients/${id}`)
}

// Servicios de Motos
export const bikeService = {
  create: (data) => api.post('/bikes', data),
  getAll: (plate = '') => api.get(`/bikes${plate ? `?plate=${encodeURIComponent(plate)}` : ''}`),
  getById: (id) => api.get(`/bikes/${id}`)
}

// Servicios de Órdenes de Trabajo
export const workOrderService = {
  create: (data) => api.post('/work-orders', data),
  getAll: (params = {}) => {
    const { status, plate, page = 1, pageSize = 10 } = params
    const queryParams = new URLSearchParams()
    if (status) queryParams.append('status', status)
    if (plate) queryParams.append('plate', plate)
    queryParams.append('page', page)
    queryParams.append('pageSize', pageSize)
    return api.get(`/work-orders?${queryParams.toString()}`)
  },
  getById: (id) => api.get(`/work-orders/${id}`),
  updateStatus: (id, status) => api.patch(`/work-orders/${id}/status`, { status }),
  addItem: (id, item) => api.post(`/work-orders/${id}/items`, item),
  deleteItem: (itemId) => api.delete(`/work-orders/items/${itemId}`)
}

export default api

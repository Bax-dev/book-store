import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: { username: string; email: string; password: string; first_name: string; last_name: string }) =>
    api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: { first_name: string; last_name: string }) =>
    api.put('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
}

// Books API
export const booksAPI = {
  getAll: async (params?: {
    page?: number
    limit?: number
    search?: string
    category_id?: number
    min_price?: number
    max_price?: number
    sort_by?: string
    sort_order?: 'asc' | 'desc'
  }) => {
    const response = await api.get('/books', { params })
    return response.data
  },
  getById: async (id: number) => {
    const response = await api.get(`/books/${id}`)
    return response.data
  },
  getByCategory: async (categoryId: number, params?: { page?: number; limit?: number }) => {
    const response = await api.get(`/books/category/${categoryId}`, { params })
    return response.data
  },
  getFeatured: async (limit?: number) => {
    const response = await api.get('/books/featured', { params: { limit } })
    return response.data
  },
}

// Categories API
export const categoriesAPI = {
  getAll: async () => {
    const response = await api.get('/categories')
    return response.data
  },
  getById: async (id: number) => {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },
}

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (data: { book_id: number; quantity: number }) =>
    api.post('/cart', data),
  updateCartItem: (id: number, data: { quantity: number }) =>
    api.put(`/cart/${id}`, data),
  removeFromCart: (id: number) => api.delete(`/cart/${id}`),
  clearCart: () => api.delete('/cart'),
  getCartTotal: () => api.get('/cart/total'),
}

// Orders API
export const ordersAPI = {
  getUserOrders: (params?: { page?: number; limit?: number }) =>
    api.get('/orders', { params }),
  getOrderById: (id: number) => api.get(`/orders/${id}`),
  createOrder: (data: { shipping_address: string; billing_address: string }) =>
    api.post('/orders', data),
  updateOrderStatus: (id: number, data: { status: string }) =>
    api.put(`/orders/${id}/status`, data),
  getAllOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders/admin/all', { params }),
}

// Reviews API
export const reviewsAPI = {
  getBookReviews: (bookId: number, params?: { page?: number; limit?: number }) =>
    api.get(`/reviews/book/${bookId}`, { params }),
  getUserReviews: (params?: { page?: number; limit?: number }) =>
    api.get('/reviews/user', { params }),
  createReview: (data: { book_id: number; rating: number; comment?: string }) =>
    api.post('/reviews', data),
  updateReview: (id: number, data: { rating: number; comment?: string }) =>
    api.put(`/reviews/${id}`, data),
  deleteReview: (id: number) => api.delete(`/reviews/${id}`),
  getReviewStats: (bookId: number) => api.get(`/reviews/book/${bookId}/stats`),
}

// Payments API
export const paymentsAPI = {
  createPaymentIntent: (data: { order_id: number; payment_method_id?: string }) =>
    api.post('/payments/create-intent', data),
  confirmPayment: (data: { payment_intent_id: string }) =>
    api.post('/payments/confirm', data),
  getPaymentStatus: (orderId: number) => api.get(`/payments/status/${orderId}`),
  getPaymentHistory: (params?: { page?: number; limit?: number }) =>
    api.get('/payments/history', { params }),
}

export default api

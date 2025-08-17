export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: 'user' | 'admin'
  created_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface Book {
  id: number
  title: string
  author: string
  isbn?: string
  description?: string
  price: number
  stock_quantity: number
  cover_image_url?: string
  category_id?: number
  publication_year?: number
  created_at: string
  updated_at: string
}

export interface BookWithCategory extends Book {
  category_name?: string
}

export interface Category {
  id: number
  name: string
  description?: string
  created_at: string
}

export interface Order {
  id: number
  user_id: number
  total_amount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  shipping_address: string
  billing_address?: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  book_id: number
  quantity: number
  unit_price: number
  total_price: number
  title?: string
  author?: string
  cover_image_url?: string
}

export interface OrderWithItems extends Order {
  items: OrderItem[]
  user?: User
}

export interface CartItem {
  id: number
  user_id: number
  book_id: number
  quantity: number
  created_at: string
  title?: string
  author?: string
  price: number
  cover_image_url?: string
  stock_quantity?: number
}

export interface CartTotal {
  total: number
  item_count: number
}

export interface Review {
  id: number
  user_id: number
  book_id: number
  rating: number
  comment?: string
  created_at: string
  first_name?: string
  last_name?: string
  title?: string
  cover_image_url?: string
}

export interface ReviewWithUser extends Review {
  user?: User
}

export interface ReviewStats {
  total_reviews: number
  average_rating: number
  five_star: number
  four_star: number
  three_star: number
  two_star: number
  one_star: number
}

export interface PaymentIntentResponse {
  client_secret: string
  payment_intent_id: string
  amount: number
  authorization_url?: string
}

export interface PaymentStatus {
  order_id: number
  status: string
  amount: number
  created_at: string
}

export interface PaystackTransaction {
  id: string
  amount: number
  currency: string
  status: string
  reference: string
  metadata: {
    order_id: string
    user_id: string
  }
  created_at: string
}

export interface PaystackInitializeResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

export interface PaystackVerifyResponse {
  status: boolean
  message: string
  data: PaystackTransaction
}

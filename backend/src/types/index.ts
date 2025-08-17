export interface User {
  id?: number;
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: 'user' | 'admin';
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: 'user' | 'admin';
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'admin';
  created_at: Date;
}

export interface Book {
  id?: number;
  title: string;
  author: string;
  isbn?: string;
  description?: string;
  price: number;
  stock_quantity: number;
  cover_image_url?: string;
  category_id: number;
  category_name?: string;
  publication_year?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: number;
  isbn?: string;
  publication_year?: number;
  cover_image_url?: string;
}

export interface UpdateBookRequest {
  title?: string;
  author?: string;
  description?: string;
  price?: number;
  stock_quantity?: number;
  category_id?: number;
  isbn?: string;
  publication_year?: number;
  cover_image_url?: string;
}

export interface BookWithCategory extends Book {
  category_name?: string;
}

export interface Category {
  id?: number;
  name: string;
  description?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
}

export interface Order {
  id?: number;
  user_id: number;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  shipping_address: string;
  created_at?: Date;
  updated_at?: Date;
  items?: OrderItem[];
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

export interface CreateOrderRequest {
  user_id: number;
  total_amount: number;
  shipping_address: string;
  items: {
    book_id: number;
    quantity: number;
    price: number;
  }[];
}

export interface UpdateOrderStatusRequest {
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
}

export interface OrderItem {
  id?: number;
  order_id: number;
  book_id: number;
  quantity: number;
  price: number;
  title?: string;
  cover_image_url?: string;
  created_at?: Date;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  user?: UserResponse;
}

export interface CartItem {
  id?: number;
  user_id: number;
  book_id: number;
  quantity: number;
  created_at?: Date;
  updated_at?: Date;
  title?: string;
  price: number; // Price is always available when retrieved from database (joined with books table)
  cover_image_url?: string;
  stock_quantity?: number;
}

export interface CreateCartItemRequest {
  user_id: number;
  book_id: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity?: number;
}

export interface Review {
  id?: number;
  user_id: number;
  book_id: number;
  rating: number;
  comment?: string;
  created_at?: Date;
  updated_at?: Date;
  username?: string;
  first_name?: string;
  last_name?: string;
  title?: string;
  cover_image_url?: string;
}

export interface CreateReviewRequest {
  user_id: number;
  book_id: number;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  comment?: string;
}

export interface ReviewWithUser extends Review {
  user?: UserResponse;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: number;
  min_price?: number;
  max_price?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// Payment Types
export interface PaymentIntentResponse {
  client_secret: string;
  payment_intent_id: string;
  amount: number;
  authorization_url?: string;
}

export interface PaymentStatus {
  order_id: number;
  status: string;
  amount: number;
  created_at: string;
}

export interface PaystackTransaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  reference: string;
  metadata: {
    order_id: string;
    user_id: string;
  };
  created_at: string;
}

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: PaystackTransaction;
}

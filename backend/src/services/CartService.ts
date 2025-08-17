import { CartRepository } from '../repositories/CartRepository';
import { BookRepository } from '../repositories/BookRepository';
import { CreateCartItemRequest, UpdateCartItemRequest, CartItem } from '../types';

export class CartService {
  static async addToCart(userId: number, bookId: number, quantity: number): Promise<CartItem> {
    // Validate book exists and has sufficient stock
    const book = await BookRepository.findById(bookId);
    if (!book) {
      throw new Error('Book not found');
    }

    if (book.stock_quantity < quantity) {
      throw new Error('Insufficient stock');
    }

    // Check if item already exists in cart
    const existingItem = await CartRepository.findByUserAndBook(userId, bookId);
    
    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > book.stock_quantity) {
        throw new Error('Insufficient stock for requested quantity');
      }
      
      const updatedItem = await CartRepository.update(existingItem.id!, { quantity: newQuantity });
      if (!updatedItem) {
        throw new Error('Failed to update cart item');
      }
      return updatedItem;
    } else {
      // Create new cart item
      return await CartRepository.create({
        user_id: userId,
        book_id: bookId,
        quantity
      });
    }
  }

  static async updateCartItem(userId: number, cartItemId: number, quantity: number): Promise<CartItem> {
    // Get cart item and verify ownership
    const cartItem = await CartRepository.findById(cartItemId);
    if (!cartItem) {
      throw new Error('Cart item not found');
    }

    if (cartItem.user_id !== userId) {
      throw new Error('Unauthorized access to cart item');
    }

    // Validate quantity
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than zero');
    }

    // Check book stock
    const book = await BookRepository.findById(cartItem.book_id);
    if (!book) {
      throw new Error('Book not found');
    }

    if (book.stock_quantity < quantity) {
      throw new Error('Insufficient stock');
    }

    const updatedItem = await CartRepository.update(cartItemId, { quantity });
    if (!updatedItem) {
      throw new Error('Failed to update cart item');
    }
    return updatedItem;
  }

  static async removeFromCart(userId: number, cartItemId: number): Promise<boolean> {
    // Get cart item and verify ownership
    const cartItem = await CartRepository.findById(cartItemId);
    if (!cartItem) {
      throw new Error('Cart item not found');
    }

    if (cartItem.user_id !== userId) {
      throw new Error('Unauthorized access to cart item');
    }

    return await CartRepository.delete(cartItemId);
  }

  static async getUserCart(userId: number): Promise<CartItem[]> {
    return await CartRepository.findByUserId(userId);
  }

  static async getCartTotal(userId: number): Promise<{ total: number; item_count: number }> {
    return await CartRepository.getCartTotal(userId);
  }

  static async clearCart(userId: number): Promise<boolean> {
    return await CartRepository.deleteByUserId(userId);
  }

  static async validateCartItems(userId: number): Promise<{ valid: boolean; errors: string[] }> {
    const cartItems = await CartRepository.findByUserId(userId);
    const errors: string[] = [];

    for (const item of cartItems) {
      const book = await BookRepository.findById(item.book_id);
      
      if (!book) {
        errors.push(`Book "${item.title}" no longer exists`);
        continue;
      }

      if (book.stock_quantity < item.quantity) {
        errors.push(`Insufficient stock for "${book.title}". Available: ${book.stock_quantity}, Requested: ${item.quantity}`);
      }

      if (book.price !== item.price) {
        errors.push(`Price has changed for "${book.title}". New price: $${book.price}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  static async getCartItemCount(userId: number): Promise<number> {
    return await CartRepository.countByUserId(userId);
  }
}

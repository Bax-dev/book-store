import { Request, Response } from 'express';
import { CartService } from '../services/CartService';
import { validationResult } from 'express-validator';

export class CartController {
  static async getUserCart(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const cartItems = await CartService.getUserCart(userId);

      res.status(200).json({
        success: true,
        data: { cart_items: cartItems }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch cart'
      });
    }
  }

  static async addToCart(req: Request, res: Response): Promise<void> {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
        return;
      }

      const userId = (req as any).user.userId;
      const { book_id, quantity } = req.body;

      const cartItem = await CartService.addToCart(userId, book_id, quantity);

      res.status(200).json({
        success: true,
        message: 'Item added to cart successfully',
        data: { cart_item: cartItem }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to add item to cart'
      });
    }
  }

  static async updateCartItem(req: Request, res: Response): Promise<void> {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
        return;
      }

      const userId = (req as any).user.userId;
      const cartItemId = parseInt(req.params.id);
      const { quantity } = req.body;

      if (isNaN(cartItemId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid cart item ID'
        });
        return;
      }

      const cartItem = await CartService.updateCartItem(userId, cartItemId, quantity);

      res.status(200).json({
        success: true,
        message: 'Cart item updated successfully',
        data: { cart_item: cartItem }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update cart item'
      });
    }
  }

  static async removeFromCart(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const cartItemId = parseInt(req.params.id);

      if (isNaN(cartItemId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid cart item ID'
        });
        return;
      }

      await CartService.removeFromCart(userId, cartItemId);

      res.status(200).json({
        success: true,
        message: 'Item removed from cart successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to remove item from cart'
      });
    }
  }

  static async clearCart(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      await CartService.clearCart(userId);

      res.status(200).json({
        success: true,
        message: 'Cart cleared successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to clear cart'
      });
    }
  }

  static async getCartTotal(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const cartTotal = await CartService.getCartTotal(userId);

      res.status(200).json({
        success: true,
        data: { cart_total: cartTotal }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get cart total'
      });
    }
  }

  static async validateCart(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const validation = await CartService.validateCartItems(userId);

      res.status(200).json({
        success: true,
        data: { validation }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to validate cart'
      });
    }
  }
}

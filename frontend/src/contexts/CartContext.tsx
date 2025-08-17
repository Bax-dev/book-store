import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { cartAPI } from '../services/api'
import { CartItem, CartTotal } from '../types'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

interface CartContextType {
  cartItems: CartItem[]
  cartTotal: CartTotal
  addToCart: (bookId: number, quantity: number) => Promise<void>
  updateCartItem: (id: number, quantity: number) => Promise<void>
  removeFromCart: (id: number) => Promise<void>
  clearCart: () => Promise<void>
  isLoading: boolean
  refreshCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

interface CartProviderProps {
  children: ReactNode
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cartTotal, setCartTotal] = useState<CartTotal>({ total: 0, item_count: 0 })
  const [isLoading, setIsLoading] = useState(false)
  const { user, token } = useAuth()

  const refreshCart = async () => {
    if (!user || !token) {
      setCartItems([])
      setCartTotal({ total: 0, item_count: 0 })
      return
    }

    try {
      setIsLoading(true)
      const [cartResponse, totalResponse] = await Promise.all([
        cartAPI.getCart(),
        cartAPI.getCartTotal()
      ])

      setCartItems(cartResponse.data)
      setCartTotal(totalResponse.data)
    } catch (error) {
      console.error('Failed to refresh cart:', error)
      toast.error('Failed to load cart')
      // Clear cart data on error
      setCartItems([])
      setCartTotal({ total: 0, item_count: 0 })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user && token) {
      refreshCart()
    } else {
      // Clear cart when user is not authenticated
      setCartItems([])
      setCartTotal({ total: 0, item_count: 0 })
    }
  }, [user, token])

  const addToCart = async (bookId: number, quantity: number) => {
    if (!user || !token) {
      toast.error('Please login to add items to cart')
      return
    }

    try {
      setIsLoading(true)
      await cartAPI.addToCart({ book_id: bookId, quantity })
      await refreshCart()
      toast.success('Added to cart successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to add to cart'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const updateCartItem = async (id: number, quantity: number) => {
    if (!user || !token) return

    try {
      setIsLoading(true)
      await cartAPI.updateCartItem(id, { quantity })
      await refreshCart()
      toast.success('Cart updated successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update cart'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const removeFromCart = async (id: number) => {
    if (!user || !token) return

    try {
      setIsLoading(true)
      await cartAPI.removeFromCart(id)
      await refreshCart()
      toast.success('Item removed from cart!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to remove item'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const clearCart = async () => {
    if (!user || !token) return

    try {
      setIsLoading(true)
      await cartAPI.clearCart()
      await refreshCart()
      toast.success('Cart cleared successfully!')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to clear cart'
      toast.error(message)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const value: CartContextType = {
    cartItems,
    cartTotal,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    isLoading,
    refreshCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

import { createContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    const saved = localStorage.getItem('carmina_cart')
    if (saved) {
      setItems(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('carmina_cart', JSON.stringify(items))
  }, [items])

  const addItem = (item) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.bouquet_template === item.bouquet_template)
      if (existing) {
        return current.map((entry) => entry.bouquet_template === item.bouquet_template ? { ...entry, quantity: entry.quantity + item.quantity } : entry)
      }
      toast.success('Added to cart')
      return [...current, item]
    })
  }

  const removeItem = (id) => {
    setItems((current) => current.filter((item) => item.bouquet_template !== id))
  }

  const clearCart = () => {
    setItems([])
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export default CartContext

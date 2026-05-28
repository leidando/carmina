import { useContext } from 'react'
import { Link } from 'react-router-dom'
import CartContext from '../contexts/CartContext'

export default function Cart() {
  const { items, removeItem } = useContext(CartContext)
  const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="glass-card rounded-[32px] border border-white/70 p-6">
        <h1 className="text-3xl font-semibold text-slate-900">Your Cart</h1>
        <p className="mt-2 text-slate-600">Review your bouquet selection before checkout.</p>
      </div>
      {items.length === 0 ? (
        <div className="glass-card rounded-[32px] border border-white/70 p-8 text-center text-slate-700">
          <p className="text-xl">Your cart is empty.</p>
          <Link to="/shop" className="mt-4 inline-flex rounded-full bg-rose px-5 py-3 text-white">Shop bouquets</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.bouquet_template} className="glass-card flex flex-col gap-4 rounded-[32px] border border-white/70 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Bouquet #{item.bouquet_template}</h2>
                <p className="text-slate-600">Quantity: {item.quantity}</p>
                <p className="text-slate-600">Unit price: ${item.unit_price}</p>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => removeItem(item.bouquet_template)} className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:border-rose hover:text-rose">Remove</button>
              </div>
            </div>
          ))}
          <div className="glass-card rounded-[32px] border border-white/70 p-6 text-right">
            <p className="text-lg text-slate-600">Estimated total</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">${total.toFixed(2)}</p>
            <Link to="/checkout" className="mt-5 inline-flex rounded-full bg-rose px-6 py-3 text-white">Proceed to checkout</Link>
          </div>
        </div>
      )}
    </section>
  )
}

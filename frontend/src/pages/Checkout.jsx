import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import CartContext from '../contexts/CartContext'
import AuthContext from '../contexts/AuthContext'
import api from '../api/api'

export default function Checkout() {
  const { items, clearCart } = useContext(CartContext)
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [form, setForm] = useState({
    delivery_address: '', city: '', postal_code: '', country: '', phone: '', delivery_instructions: '',
  })
  const [loading, setLoading] = useState(false)

  const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!items.length) {
      toast.error('Add an item before checking out.')
      return
    }
    setLoading(true)
    try {
      await api.post('/orders/', {
        ...form,
        items: items.map((item) => ({
          bouquet_template: item.bouquet_template,
          quantity: item.quantity,
          custom_details: item.custom_details,
        })),
      })
      clearCart()
      toast.success('Order placed successfully')
      navigate('/orders')
    } catch (error) {
      toast.error('Unable to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl space-y-8">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Checkout</h1>
        <p className="mt-3 text-slate-600">Complete your delivery information and place your order.</p>
        <div className="mt-6 grid gap-3 rounded-3xl bg-rose/10 p-5 text-slate-700">
          <p className="font-semibold">Summary</p>
          <p>{user ? user.first_name : 'Guest'} will receive a bouquet valued at <strong>${total.toFixed(2)}</strong>.</p>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 grid gap-6">
          <input required placeholder="Delivery address" value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
            <input required placeholder="Postal code" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          </div>
          <textarea placeholder="Delivery instructions" value={form.delivery_instructions} onChange={(e) => setForm({ ...form, delivery_instructions: e.target.value })} className="min-h-[140px] rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <button disabled={loading} type="submit" className="rounded-full bg-rose px-6 py-4 text-white transition hover:bg-pink-500 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Placing your order...' : `Pay $${total.toFixed(2)}`}</button>
        </form>
      </div>
    </section>
  )
}

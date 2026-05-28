import { useEffect, useState } from 'react'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/').then((response) => setOrders(response.data.results || response.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Order management</h1>
        <p className="mt-3 text-slate-600">Review recent customer orders and track fulfillment status.</p>
      </div>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="glass-card rounded-[32px] border border-white/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-rose">Order #{order.id}</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">{order.delivery_address}</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">{order.status.replace('_', ' ')}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-slate-600">
              <span>Total: ${order.total_amount}</span>
              <span>City: {order.city}</span>
              <span>Phone: {order.phone}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

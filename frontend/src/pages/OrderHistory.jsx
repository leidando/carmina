import { useEffect, useState } from 'react'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function OrderHistory() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/').then((response) => {
      setOrders(response.data.results || response.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Order history</h1>
        <p className="mt-3 text-slate-600">Track your past orders and view the latest delivery status.</p>
      </div>
      {orders.length === 0 ? (
        <div className="glass-card rounded-[32px] border border-white/70 p-8 text-center text-slate-700">No orders found yet.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="glass-card rounded-[32px] border border-white/70 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Order #{order.id}</h2>
                  <p className="mt-2 text-slate-600">Status: <span className="font-semibold text-rose">{order.status.replace('_', ' ')}</span></p>
                </div>
                <p className="text-xl font-semibold text-slate-900">${order.total_amount}</p>
              </div>
              <p className="mt-4 text-slate-600">Delivered to {order.delivery_address}, {order.city}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

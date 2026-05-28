import { useEffect, useState } from 'react'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/').then((response) => setStats(response.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Admin dashboard</h1>
        <p className="mt-3 text-slate-600">Monitor sales, inventory alerts, and recent order activity.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="glass-card rounded-[32px] border border-white/70 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-rose">Total Sales</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">${stats.total_sales.toFixed(2)}</p>
        </div>
        <div className="glass-card rounded-[32px] border border-white/70 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-rose">Orders</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">{stats.order_count}</p>
        </div>
        <div className="glass-card rounded-[32px] border border-white/70 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-rose">Low stock alerts</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">{stats.low_stock_alerts}</p>
        </div>
      </div>
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h2 className="text-2xl font-semibold text-slate-900">Recent orders</h2>
        <div className="mt-6 space-y-4">
          {stats.recent_orders.map((order) => (
            <div key={order.id} className="rounded-[28px] bg-white/80 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-slate-900">Order #{order.id}</p>
                <p className="text-sm text-slate-600">{order.user__email}</p>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span>Status: {order.status}</span>
                <span>Total: ${order.total_amount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

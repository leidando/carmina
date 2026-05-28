import { useEffect, useState } from 'react'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AdminInventory() {
  const [flowers, setFlowers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/flowers/').then((response) => setFlowers(response.data.results || response.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Inventory management</h1>
        <p className="mt-3 text-slate-600">Review flower stock and monitor availability across the catalog.</p>
      </div>
      <div className="grid gap-4">
        {flowers.map((flower) => (
          <div key={flower.id} className={`glass-card rounded-[32px] border p-6 ${flower.stock < 12 ? 'border-rose/60 bg-rose/10' : 'border-white/70 bg-white/80'}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{flower.name}</h2>
                <p className="text-slate-600">{flower.flower_type} — {flower.color}</p>
              </div>
              <p className="text-xl font-semibold text-slate-900">Stock: {flower.stock}</p>
            </div>
            <p className="mt-4 text-sm text-slate-600">{flower.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

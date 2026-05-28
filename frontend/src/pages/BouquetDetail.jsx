import { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/api'
import CartContext from '../contexts/CartContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function BouquetDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useContext(CartContext)
  const [bouquet, setBouquet] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/bouquets/${id}/`).then((response) => setBouquet(response.data)).catch(() => setBouquet(null)).finally(() => setLoading(false))
  }, [id])

  const handleAdd = () => {
    addItem({ bouquet_template: bouquet.id, quantity, custom_details: {}, unit_price: bouquet.base_price })
    navigate('/cart')
  }

  if (loading) return <LoadingSpinner />
  if (!bouquet) return <div className="text-center text-xl text-slate-700">Bouquet not found.</div>

  return (
    <section className="mx-auto max-w-5xl space-y-8">
      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <div className="glass-card rounded-[32px] p-6">
          <div className="h-96 overflow-hidden rounded-[28px] bg-slate-200">
            {bouquet.image ? <img src={bouquet.image} alt={bouquet.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
          </div>
          <div className="mt-6 space-y-3">
            <h1 className="text-3xl font-semibold text-slate-900">{bouquet.title}</h1>
            <p className="text-slate-600">{bouquet.description}</p>
            <div className="flex flex-wrap gap-2 text-sm text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1">{bouquet.occasion}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{bouquet.theme}</span>
            </div>
          </div>
        </div>
        <div className="glass-card rounded-[32px] p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-medium text-slate-700">Base price</span>
              <span className="text-2xl font-semibold text-slate-900">${bouquet.base_price}</span>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Quantity</label>
              <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="mt-2 w-24 rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-rose" />
            </div>
            <button onClick={handleAdd} className="w-full rounded-full bg-rose px-6 py-4 text-white transition hover:bg-pink-500">Add to cart</button>
            <button onClick={() => navigate('/ai-assistant')} className="w-full rounded-full border border-slate-300 bg-white px-6 py-4 text-slate-700 transition hover:border-rose hover:text-rose">Need recommendation?</button>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api/api'
import SectionTitle from '../components/SectionTitle'
import LoadingSpinner from '../components/LoadingSpinner'

const categories = ['romantic', 'birthday', 'wedding', 'anniversary', 'celebration']
const colors = ['pink', 'cream', 'lavender', 'white']

export default function Shop() {
  const [bouquets, setBouquets] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState({ occasion: '', color: '', budget: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter.occasion) params.append('occasion', filter.occasion)
    if (filter.color) params.append('color', filter.color)
    if (filter.budget) params.append('max_price', filter.budget)
    if (query) params.append('search', query)
    api.get(`/bouquets/?${params.toString()}`).then((response) => {
      setBouquets(response.data.results || response.data)
    }).catch(() => {
      setBouquets([])
    }).finally(() => setLoading(false))
  }, [filter, query])

  const count = useMemo(() => bouquets.length, [bouquets])

  return (
    <section className="space-y-10">
      <SectionTitle headline="Shop the collection" subheadline="Find the perfect bouquet" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="glass-card rounded-[32px] border border-white/70 p-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700">Search</label>
              <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-rose" placeholder="Search bouquets..." />
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold text-slate-700">Occasion</p>
              <div className="grid gap-2">
                {categories.map((option) => (
                  <button key={option} type="button" onClick={() => setFilter((prev) => ({ ...prev, occasion: prev.occasion === option ? '' : option }))} className={`rounded-full px-4 py-2 text-sm transition ${filter.occasion === option ? 'bg-rose text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold text-slate-700">Color</p>
              <div className="grid gap-2">
                {colors.map((option) => (
                  <button key={option} type="button" onClick={() => setFilter((prev) => ({ ...prev, color: prev.color === option ? '' : option }))} className={`rounded-full px-4 py-2 text-sm transition ${filter.color === option ? 'bg-rose text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700">Budget</label>
              <input value={filter.budget} onChange={(e) => setFilter((prev) => ({ ...prev, budget: e.target.value }))} type="number" className="mt-2 w-full rounded-3xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-rose" placeholder="Max price" />
            </div>
          </div>
        </aside>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-white/70 bg-white/80 px-6 py-5 shadow-glass">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Bouquets</h2>
              <p className="mt-1 text-sm text-slate-600">{count} designs curated for every occasion.</p>
            </div>
            <Link to="/ai-assistant" className="rounded-full bg-slate-900 px-5 py-3 text-sm text-white transition hover:bg-rose">Ask for recommendations</Link>
          </div>
          {loading ? <LoadingSpinner /> : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {bouquets.map((item) => (
                <motion.article key={item.id} whileHover={{ y: -4 }} className="glass-card rounded-[32px] border border-white/70 p-5">
                  <div className="h-56 overflow-hidden rounded-3xl bg-slate-200">
                    {item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
                  </div>
                  <div className="mt-5">
                    <p className="text-xs uppercase tracking-[0.32em] text-rose">{item.theme}</p>
                    <h3 className="mt-3 text-xl font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-3 max-h-20 overflow-hidden text-slate-600">{item.description}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-lg font-semibold text-slate-900">${item.base_price}</span>
                    <Link to={`/bouquet/${item.id}`} className="rounded-full bg-rose px-4 py-2 text-sm text-white">Customize</Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

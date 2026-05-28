import { useState } from 'react'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

const initial = { occasion: '', colors: '', budget: '', preferences: '', theme: '' }

export default function AIAssistant() {
  const [form, setForm] = useState(initial)
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)

  const search = async () => {
    setLoading(true)
    try {
      const response = await api.post('/recommendations/', form)
      setSuggestions(response.data)
    } catch {
      setSuggestions([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">AI bouquet assistant</h1>
        <p className="mt-3 text-slate-600">Tell us your occasion and style, and receive handpicked bouquet recommendations.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <input value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} placeholder="Occasion" className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 outline-none focus:border-rose" />
          <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Preferred colors" className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 outline-none focus:border-rose" />
          <input value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} placeholder="Budget" className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 outline-none focus:border-rose" />
          <input value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })} placeholder="Flower preferences" className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 outline-none focus:border-rose" />
          <input value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} placeholder="Theme" className="rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 outline-none focus:border-rose" />
        </div>
        <button onClick={search} disabled={loading} className="mt-6 rounded-full bg-rose px-8 py-4 text-white transition hover:bg-pink-500 disabled:opacity-60">{loading ? 'Finding bouquets...' : 'Get recommendations'}</button>
      </div>
      <div>
        {loading ? <LoadingSpinner /> : suggestions.length === 0 ? (<p className="text-slate-600">Use the assistant to discover beautiful bouquet ideas.</p>) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((item) => (
              <article key={item.id} className="glass-card rounded-[32px] border border-white/70 p-5">
                <div className="h-52 overflow-hidden rounded-3xl bg-slate-200">
                  {item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 max-h-20 overflow-hidden text-slate-600">{item.description}</p>
                <div className="mt-4 flex items-center justify-between text-slate-700">
                  <span>${item.base_price}</span>
                  <span className="rounded-full bg-rose/10 px-3 py-1 text-sm text-rose">{item.occasion}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

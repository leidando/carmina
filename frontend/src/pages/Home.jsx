import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api/api'
import SectionTitle from '../components/SectionTitle'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Home() {
  const [bouquets, setBouquets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bouquets/?limit=6').then((response) => {
      setBouquets(response.data.results || response.data)
    }).catch(() => {
      setBouquets([])
    }).finally(() => setLoading(false))
  }, [])

  return (
    <section className="space-y-10">
      <div className="glass-card mx-auto max-w-6xl rounded-[32px] border border-white/60 px-6 py-16 shadow-glass sm:px-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-rose/20 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-rose">Premium floral design</p>
            <h1 className="text-5xl font-semibold leading-tight text-slate-900 sm:text-6xl">A beautiful bouquet, designed by AI and crafted by hand.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">Discover premium bouquets, customize your arrangement, and track every delivery from our elegant shop management platform.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop" className="rounded-full bg-rose px-6 py-3 text-white shadow-lg transition hover:bg-pink-500">Browse Bouquets</Link>
              <Link to="/ai-assistant" className="rounded-full border border-rose px-6 py-3 text-rose transition hover:bg-rose/10">Meet the AI Assistant</Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="glass-card rounded-[28px] p-6">
              <p className="text-sm uppercase tracking-[0.25em] text-rose">Featured</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">Seasonal Favorites</h2>
              <p className="mt-3 text-slate-600">Handpicked bouquet designs that reflect modern romance and timeless charm.</p>
            </div>
            <div className="glass-card rounded-[28px] p-6">
              <p className="text-sm uppercase tracking-[0.25em] text-rose">Fast delivery</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">Track every order</h2>
              <p className="mt-3 text-slate-600">Stay updated with real-time delivery status from our shop dashboard.</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <SectionTitle headline="Featured Bouquets" subheadline="Luxury blooms" />
        {loading ? <LoadingSpinner /> : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {bouquets.map((item) => (
              <motion.article key={item.id} whileHover={{ y: -5 }} className="glass-card rounded-[32px] border border-white/70 p-6">
                <div className="h-60 overflow-hidden rounded-3xl bg-slate-200">
                  {item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
                </div>
                <div className="mt-6">
                  <p className="text-sm uppercase tracking-[0.25em] text-rose">{item.occasion}</p>
                  <h3 className="mt-3 text-2xl font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-3 max-h-20 overflow-hidden text-slate-600">{item.description}</p>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xl font-semibold text-slate-900">${item.base_price}</span>
                  <Link to={`/bouquet/${item.id}`} className="rounded-full bg-slate-900 px-4 py-2 text-sm text-white">View</Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

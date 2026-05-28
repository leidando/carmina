import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthContext from '../contexts/AuthContext'

export default function Register() {
  const { register } = useContext(AuthContext)
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await register(form)
      navigate('/login')
    } catch (error) {
      alert('Registration failed. Please review your information.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Create your account</h1>
        <p className="mt-3 text-slate-600">Join Carmina’s for personalized bouquets and real-time order tracking.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <input required placeholder="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <input placeholder="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <button disabled={loading} className="w-full rounded-full bg-rose px-6 py-4 text-white transition hover:bg-pink-500">{loading ? 'Creating account...' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">Already have an account? <Link to="/login" className="text-rose">Sign in</Link></p>
      </div>
    </section>
  )
}

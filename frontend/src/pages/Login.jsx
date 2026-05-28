import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthContext from '../contexts/AuthContext'

export default function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await login(credentials.email, credentials.password)
      navigate('/')
    } catch (error) {
      alert('Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-3 text-slate-600">Access your account and continue customizing beautiful bouquets.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <input type="email" required value={credentials.email} onChange={(e) => setCredentials({ ...credentials, email: e.target.value })} placeholder="Email" className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <input type="password" required value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} placeholder="Password" className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-4 text-slate-700 shadow-sm outline-none focus:border-rose" />
          <button disabled={loading} className="w-full rounded-full bg-rose px-6 py-4 text-white transition hover:bg-pink-500">{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">New to Carmina’s? <Link to="/register" className="text-rose">Create an account</Link></p>
      </div>
    </section>
  )
}

import { useContext, useEffect, useState } from 'react'
import AuthContext from '../contexts/AuthContext'
import api from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Profile() {
  const { user } = useContext(AuthContext)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/users/me/').then((response) => {
      setProfile(response.data.profile)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="glass-card rounded-[32px] border border-white/70 p-8">
        <h1 className="text-3xl font-semibold text-slate-900">Your profile</h1>
        <p className="mt-3 text-slate-600">Manage your contact details and order preferences.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-[28px] bg-white/90 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Account</h2>
            <p className="mt-3 text-slate-600">{user?.email}</p>
            <p className="mt-1 text-slate-600">{user?.first_name} {user?.last_name}</p>
          </div>
          <div className="rounded-[28px] bg-white/90 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Shipping</h2>
            <p className="mt-3 text-slate-600">{profile?.address || 'Add your address in the admin profile later.'}</p>
            <p className="mt-1 text-slate-600">{profile?.city}, {profile?.country}</p>
            <p className="mt-1 text-slate-600">{profile?.phone}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

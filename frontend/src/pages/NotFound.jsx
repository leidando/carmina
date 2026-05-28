import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl rounded-[32px] border border-white/70 bg-white/80 px-8 py-20 text-center shadow-glass">
      <h1 className="text-5xl font-bold text-slate-900">404</h1>
      <p className="mt-4 text-xl text-slate-600">We couldn't find the page you were looking for.</p>
      <Link to="/" className="mt-8 inline-flex rounded-full bg-rose px-6 py-3 text-white hover:bg-pink-500">Back to home</Link>
    </section>
  )
}

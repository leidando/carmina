import { Link, NavLink } from 'react-router-dom'
import { useContext } from 'react'
import { FaLeaf, FaShoppingBag } from 'react-icons/fa'
import AuthContext from '../contexts/AuthContext'

const activeClass = 'text-rose font-semibold'

export default function Header() {
  const { user, logout } = useContext(AuthContext)
  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-xl font-bold text-slate-900">
          <FaLeaf className="text-rose" />
          Carmina’s
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/shop" className={({ isActive }) => isActive ? activeClass : 'text-slate-700 hover:text-rose'}>Shop</NavLink>
          <NavLink to="/ai-assistant" className={({ isActive }) => isActive ? activeClass : 'text-slate-700 hover:text-rose'}>AI Assistant</NavLink>
          <NavLink to="/cart" className={({ isActive }) => isActive ? activeClass : 'text-slate-700 hover:text-rose'}><FaShoppingBag className="inline" /> Cart</NavLink>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {user.is_admin && <Link to="/admin" className="rounded-full border border-rose px-4 py-2 text-sm text-rose">Admin</Link>}
              <Link to="/profile" className="text-slate-700 hover:text-rose">{user.first_name}</Link>
              <button onClick={logout} className="rounded-full bg-rose px-4 py-2 text-white transition hover:bg-pink-500">Logout</button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="rounded-full border border-slate-300 px-4 py-2 text-slate-700 hover:border-rose hover:text-rose">Login</Link>
              <Link to="/register" className="rounded-full bg-rose px-4 py-2 text-white shadow-lg hover:bg-pink-500">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

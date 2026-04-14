import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const baseNavClass =
  'rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900'

export function Navbar() {
  const { isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-black tracking-tight text-slate-900">
          Nestory
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" className={baseNavClass}>
            Начало
          </NavLink>
          <NavLink to="/listings" className={baseNavClass}>
            Обяви
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={baseNavClass}>
                Моите обяви
              </NavLink>
              <NavLink to="/dashboard/publish" className={baseNavClass}>
                Публикувай
              </NavLink>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className={baseNavClass}
              >
                Изход
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={baseNavClass}>
                Вход
              </NavLink>
              <NavLink to="/register" className={baseNavClass}>
                Регистрация
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

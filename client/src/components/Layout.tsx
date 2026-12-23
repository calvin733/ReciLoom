import { startTransition, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../api.ts'
import { useAuth } from '../auth.ts'
import { Avatar } from './Avatar.tsx'
import './Layout.css'

type Props = {
  active?: 'explore' | 'my-recipes'
  children: ReactNode
}

export function Layout({ active = 'explore', children }: Props) {
  const { user, setUser } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  async function logOut() {
    await api('/auth/logout', 'POST')
    // Digabung supaya tidak sempat dialihkan ke halaman Log in
    startTransition(() => {
      navigate('/')
      setUser(null)
    })
  }

  return (
    <>
      <header className="header">
        <div className="header-left">
          <Link to="/" className="logo">
            ReciLoom
          </Link>
          <nav className="nav">
            <Link to="/" className={active === 'explore' ? 'nav-link nav-link-active' : 'nav-link'}>
              Explore
            </Link>
            {user && (
              <Link
                to="/my-recipes"
                className={active === 'my-recipes' ? 'nav-link nav-link-active' : 'nav-link'}
              >
                My recipes
              </Link>
            )}
          </nav>
        </div>

        <div className="header-right">
          {user ? (
            <>
              <Avatar name={user.name} size={32} />
              <button className="button button-text" onClick={logOut}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                state={{ ...location.state, from: location.pathname }}
                className="button button-primary"
              >
                Log in
              </Link>
              <Link to="/register" className="button button-secondary">
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="main">{children}</main>

      <footer className="footer label">ReciLoom</footer>
    </>
  )
}

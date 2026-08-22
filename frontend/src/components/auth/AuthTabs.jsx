import { Link } from 'react-router-dom'

function AuthTabs({ mode }) {
  return (
    <nav className="auth-nav" aria-label="Account pages">
      <Link className={mode === 'login' ? 'active' : ''} to="/login">Sign in</Link>
      <Link className={mode === 'register' ? 'active' : ''} to="/register">Create account</Link>
    </nav>
  )
}

export default AuthTabs

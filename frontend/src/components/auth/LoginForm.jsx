import { Link } from 'react-router-dom'

function LoginForm({ values, loading, onChange, onSubmit }) {
  return (
    <form className="auth-form login-form" onSubmit={onSubmit}>
      <p className="form-kicker">Welcome back</p>
      <h2>Ready for your<br /><em>next chapter?</em></h2>
      <p className="form-intro">Sign in to pick up right where you left off.</p>
      <label>Email address<input required type="email" name="email" value={values.email} onChange={onChange} placeholder="you@example.com" /></label>
      <label>Password<input required minLength="6" type="password" name="password" value={values.password} onChange={onChange} placeholder="Enter your password" /></label>
      <div className="form-meta"><label className="check-label"><input type="checkbox" /> <span>Remember me</span></label><a href="#forgot">Forgot password?</a></div>
      <button className="primary-button" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'} <span>→</span></button>
      <p className="switch-copy">New to GlobeTrotter? <Link to="/register">Create an account</Link></p>
    </form>
  )
}

export default LoginForm

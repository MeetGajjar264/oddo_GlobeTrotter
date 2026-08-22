import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BrandPanel from '../components/auth/BrandPanel'
import AuthTabs from '../components/auth/AuthTabs'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'
import { getRequestError, loginUser, registerUser } from '../controllers/authController'

function AuthPage({ initialMode = 'login' }) {
  const navigate = useNavigate()
  const mode = initialMode
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [login, setLogin] = useState({ email: '', password: '' })
  const [register, setRegister] = useState({ firstName: '', lastName: '', email: '', phone: '', city: '', country: '', password: '', confirmPassword: '', bio: '', photoUrl: '' })

  const update = (setForm) => (event) => { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })) }
  const updatePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setRegister((current) => ({ ...current, photoUrl: reader.result }))
    reader.readAsDataURL(file)
  }
  const submitLogin = async (event) => {
    event.preventDefault(); setLoading(true); setError('')
    try { await loginUser(login); navigate('/home') } catch (requestError) { setError(getRequestError(requestError, 'Unable to sign in. Check your details and try again.')) } finally { setLoading(false) }
  }
  const submitRegister = async (event) => {
    event.preventDefault(); setError('')
    if (register.password !== register.confirmPassword) { setError('Passwords do not match.'); return }
    setLoading(true)
    try { await registerUser(register); navigate('/home') } catch (requestError) { setError(getRequestError(requestError, 'Unable to create your account right now.')) } finally { setLoading(false) }
  }

  return (
    <main className="auth-shell">
      <BrandPanel />
      <section className="form-panel">
        <AuthTabs mode={mode} />
        {mode === 'login' ? <LoginForm values={login} loading={loading} onChange={update(setLogin)} onSubmit={submitLogin} /> : <RegisterForm values={register} loading={loading} onChange={update(setRegister)} onPhotoChange={updatePhoto} onSubmit={submitRegister} />}
        {error && <p className="message error" role="alert">{error}</p>}
      </section>
    </main>
  )
}

export default AuthPage

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import { setToken, clearToken } from '../services/auth.js'
import '../styles/auth.css'

function EyeIcon({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      {open ? (
        <path d="M12 5c5.5 0 9 5.5 9 7s-3.5 7-9 7-9-5.5-9-7 3.5-7 9-7zm0 3a4 4 0 100 8 4 4 0 000-8z" stroke="currentColor" strokeWidth="1.5" />
      ) : (
        <>
          <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.6 6.3A9.6 9.6 0 0112 6c5.5 0 9 5.5 9 7 0 1.1-1 3.1-2.9 4.9M6.3 10.6A12.7 12.7 0 003 13c0 1.5 3.5 7 9 7 1.3 0 2.5-.3 3.6-.8" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </>
      )}
    </svg>
  )
}

export default function Login() {
  const [email, setEmail] = useState('alex@gmail.com')
  const [password, setPassword] = useState('1q2w3e')
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      if (!data?.token) throw new Error('Resposta sem token')
      setToken(data.token)
      // (opcional) lembrar e-mail
      if (remember) localStorage.setItem('last_email', email)
      navigate('/trips', { replace: true })
    } catch (err) {
      clearToken()
      setError('Falha no login. Verifica credenciais e se o backend está a correr.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* blobs decorativos */}
      <div className="auth-blobs">
        <div className="auth-blob one" />
        <div className="auth-blob two" />
        <div className="auth-blob three" />
      </div>

      <div className="auth-wrap">
        <div className="auth-card">
          <div className="brand">
            <div className="logo">WW</div>
            <h1>WonderWiser</h1>
          </div>

          <div className="auth-title">Bem-vindo de volta 👋</div>
          <div className="auth-sub">Entra para aceder às tuas trips e itinerários.</div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="input">
              <label>Email</label>
              <input
                type="email"
                placeholder="nome@dominio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="input">
              <label>Password</label>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPass ? 'Esconder password' : 'Mostrar password'}
                onClick={() => setShowPass(v => !v)}
                title={showPass ? 'Esconder' : 'Mostrar'}
              >
                <EyeIcon open={showPass}/>
              </button>
            </div>

            <div className="actions">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Lembrar-me
              </label>
              <a href="#" className="link">Esqueceste a password?</a>
            </div>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'A entrar…' : 'Entrar'}
            </button>

            {error && <div className="error">{error}</div>}

            <div className="helper">
              Não tens conta? <a className="link" href="#">Criar conta</a>
            </div>

            <hr className="hr" />

            <div className="oauth">
              <button type="button" className="oauth-btn">Continuar com Google</button>
              <div className="small">Funcionalidade ilustrativa (não ligada)</div>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

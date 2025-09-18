import { useEffect, useState } from 'react'
import api from '../services/api'
import { clearToken } from '../services/auth'
import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/me')
        setMe(data)
      } catch (e) {
        setError('Erro a carregar perfil')
      }
    }
    load()
  }, [])

  function logout() {
    clearToken()
    navigate('/login', { replace: true })
  }

  if (error) return <div style={{ color: 'red' }}>{error}</div>
  if (!me) return <div>A carregar…</div>

  return (
    <div>
      <h2>Perfil</h2>
      <p><b>Nome:</b> {me.name}</p>
      <p><b>Email:</b> {me.email}</p>
      <button onClick={logout}>Sair</button>
    </div>
  )
}

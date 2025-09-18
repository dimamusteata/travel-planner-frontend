import axios from 'axios'
import { getToken } from './auth'

const api = axios.create({
  baseURL: 'http://localhost:8080',
})

// Adiciona o token automaticamente
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    // Ajusta se o teu backend esperar outro header
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api

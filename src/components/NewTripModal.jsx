import { useState } from 'react'
import api from '../services/api.js'
import '../styles/modal.css'

export default function NewTripModal({ onClose, onCreated, userId = 1 }) {
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  async function handleCreate(e){
    e.preventDefault()
    setErr('')
    if (!title || !startDate || !endDate) { setErr('Preenche todos os campos.'); return }
    setLoading(true)
    try {
      await api.post(`/trips/user/${userId}`, { title, startDate, endDate })
      onCreated?.()     // recarrega lista
      onClose?.()
    } catch(e){
      setErr('Falha ao criar trip. Verifica backend / token.')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h3>Nova Trip</h3>
          <button className="modal-x" onClick={onClose}>✕</button>
        </div>
        <form className="modal-form" onSubmit={handleCreate}>
          <label>Título
            <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Madeira, Canadá…" />
          </label>
          <div className="grid2">
            <label>Início
              <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
            </label>
            <label>Fim
              <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
            </label>
          </div>
          {err && <div className="modal-error">{err}</div>}
          <button className="modal-primary" disabled={loading}>
            {loading ? 'A criar…' : 'Criar'}
          </button>
        </form>
        <p className="modal-hint">Ao criar, o backend pode gerar slots automaticamente (se estiveres a chamar o gerador ao criar a trip).</p>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'
import '../styles/trips.css'
import TripBoard from '../components/tripboard.jsx'
import NewTripModal from '../components/NewTripModal.jsx'

function formatDate(s){
  if(!s) return ''
  try{
    const d = new Date(s+'T00:00:00')
    return d.toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'})
  }catch{ return s }
}

export default function Trips(){
  const [trips,setTrips]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [q,setQ]=useState('')
  const [onlyFuture,setOnlyFuture]=useState(false)

  // <-- novo: controlamos a trip aberta
  const [openTrip,setOpenTrip]=useState(null)

  async function load(){
    setLoading(true); setError('')
    try{
      const {data}=await api.get('/trips')
      setTrips(Array.isArray(data)?data:[])
    }catch(e){
      setError('Não foi possível carregar as trips.')
    }finally{
      setLoading(false)
    }
  }

  useEffect(()=>{ load() },[])

  const filtered = useMemo(()=>{
    const now = new Date()
    return trips.filter(t=>{
      const hit = !q || (t.title||'').toLowerCase().includes(q.toLowerCase())
      if(!hit) return false
      if(!onlyFuture) return true
      const end = new Date(t.endDate+'T00:00:00')
      return end >= new Date(now.toDateString())
    })
  },[trips,q,onlyFuture])

  return (
    <div className="trips-wrap">
      <div className="trips-header">
        <div className="trips-title">As tuas Trips</div>
        <div className="trips-actions">
          <input
            className="trips-input"
            placeholder="Procurar por título…"
            value={q}
            onChange={e=>setQ(e.target.value)}
          />
          <button className="trips-btn" onClick={()=>setOnlyFuture(v=>!v)}>
            {onlyFuture?'Todas':'Só futuras'}
          </button>
          <button className="trips-btn" onClick={load}>Recarregar</button>
          <button className="trips-btn primary" onClick={()=>setOpenNew(true)}>
            Nova Trip
          </button>
        </div>
      </div>

      {loading && (
        <div className="trips-grid">
          {Array.from({length:6}).map((_,i)=>(<div key={i} className="skeleton" />))}
        </div>
      )}

      {!loading && error && (
        <div className="error">
          {error} <button className="trips-btn" onClick={load} style={{marginLeft:8}}>Tentar novamente</button>
        </div>
      )}

      {!loading && !error && filtered.length===0 && (
        <div className="empty">Sem resultados {q ? `para “${q}”` : ''}. Cria a tua primeira trip ✨</div>
      )}

      {!loading && !error && filtered.length>0 && (
        <div className="trips-grid">
          {filtered.map(t=>(
            <article className="trip-card" key={t.id}>
              <div className="trip-title">{t.title||'Sem título'}</div>
              <div className="trip-dates">
                {formatDate(t.startDate)} → {formatDate(t.endDate)}
              </div>
              <div className="trip-footer">
                <span className="badge">#{t.id}</span>
                {/* <-- só esta linha mudou */}
                <button className="trips-btn" onClick={()=>setOpenTrip(t)}>
                  Ver detalhes
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* <-- board inline; mantém tudo o resto igual */}
      {openTrip && (
        <TripBoard trip={openTrip} onClose={()=>setOpenTrip(null)} />
      )}
      
    </div>
  )
}

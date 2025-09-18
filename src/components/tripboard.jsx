import { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'
import '../styles/board.css'

const ROWS = ['MORNING','AFTERNOON','EVENING']
const ROW_LABEL = { MORNING:'Manhã', AFTERNOON:'Tarde', EVENING:'Noite' }
const COLS_PER_PAGE = 7

function parseDate(d){ return new Date(d+'T00:00:00') }
function fmtDay(d){ return d.toLocaleDateString(undefined,{weekday:'short', day:'2-digit', month:'short'}) }
function addDays(d, n){ const x=new Date(d); x.setDate(x.getDate()+n); return x }
function isSameDay(a,b){ return a.toDateString()===b.toDateString() }

export default function TripBoard({ trip, onClose }) {
  const [slots,setSlots]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [pageStart,setPageStart]=useState(null) // Date

  useEffect(()=>{
    let active=true
    async function load(){
      setLoading(true); setError('')
      try{
        const { data } = await api.get(`/trips/${trip.id}/slots`)
        if(!active) return
        setSlots(Array.isArray(data)?data:[])
        // primeira coluna = min date
        const min = data.reduce((m,s)=> m && parseDate(m) < parseDate(s.day) ? m : s.day, data[0]?.day)
        setPageStart(min? parseDate(min) : null)
      }catch(e){ setError('Não foi possível carregar slots.') }
      finally{ if(active) setLoading(false) }
    }
    load()
    return ()=>{ active=false }
  },[trip.id])

  // range de dias da página atual
  const days = useMemo(()=>{
    if(!pageStart) return []
    return Array.from({length: COLS_PER_PAGE}, (_,i)=> addDays(pageStart,i))
  },[pageStart])

  // mapa rápido: key = day|timeOfDay
  const map = useMemo(()=>{
    const m = new Map()
    slots.forEach(s=>{
      m.set(`${s.day}|${s.timeOfDay}`, s)
    })
    return m
  },[slots])

  function nextPage(){
    if(!days.length) return
    setPageStart(addDays(days[0], COLS_PER_PAGE))
  }
  function prevPage(){
    if(!days.length) return
    setPageStart(addDays(days[0], -COLS_PER_PAGE))
  }

  return (
    <div className="board-wrap" style={{'--cols': COLS_PER_PAGE}}>
      <div className="board-header">
        <div className="board-title">
          Itinerário — {trip.title} ({trip.startDate} → {trip.endDate})
        </div>
        <div className="board-nav">
          <button className="board-btn" onClick={prevPage}>◀ Semana anterior</button>
          <button className="board-btn" onClick={nextPage}>Semana seguinte ▶</button>
          <button className="board-btn" onClick={onClose}>Fechar ✕</button>
        </div>
      </div>

      {loading && <div className="empty">A carregar…</div>}
      {error && <div className="empty">{error}</div>}

      {!loading && !error && days.length>0 && (
        <div className="board-grid">
          {/* Cabeçalho */}
          <div className="board-cell board-head">Período</div>
          {days.map((d,i)=>(
            <div key={i} className="board-cell board-head">{fmtDay(d)}</div>
          ))}

          {/* Linhas por time of day */}
          {ROWS.map(row=>(
            <FragmentRow key={row} row={row} days={days} map={map} />
          ))}
        </div>
      )}

      {!loading && !error && days.length===0 && (
        <div className="empty">Sem dados de slots.</div>
      )}
    </div>
  )
}

function FragmentRow({ row, days, map }){
  return (
    <>
      <div className="board-cell board-rowname">{ROW_LABEL[row]}</div>
      {days.map((d,i)=>{
        const key = `${d.toISOString().slice(0,10)}|${row}`
        const s = map.get(key)
        return (
          <div key={i} className="board-cell">
            {s ? (
              <div className="slot">
                <div className="name">{s.activityName || '—'}</div>
                <div className="meta">
                  <span className="badge-free">{s.status || 'FREE'}</span>
                  {s.notes ? ` · ${s.notes}` : ''}
                </div>
              </div>
            ) : (
              <div className="empty">Livre</div>
            )}
          </div>
        )
      })}
    </>
  )
}

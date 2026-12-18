import { useEffect, useMemo, useRef, useState } from 'react'
import Pixel from './Pixel.jsx'
import {
  COLORS, PAL, CN, MON, MS, DOW, DOWF,
  pd, key, today, endDate, fmtD, when, byTime, gLink, oLink,
  cid, color, lsGet, lsSet, clean, blank, downloadIcs,
} from './lib.js'

const Ico = ({ d, cls = 'i' }) => (
  <svg className={cls} viewBox="0 0 24 24">{d.map(p => <path key={p} d={p} />)}</svg>
)
const CalIco = () => (
  <svg className="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4" /></svg>
)

function Header({ events, view, setView, onAdd, onAll, q, setQ }) {
  // อัปเดตฉากทุก 5 นาที ให้ท้องฟ้าเปลี่ยนตามเวลาแม้เปิดค้างไว้
  // ใส่ ?h=20 ท้าย URL เพื่อลองดูฉากตามชั่วโมงที่ต้องการ
  const mk = () => { const d = new Date(), h = new URLSearchParams(location.search).get('h'); if (h !== null && h !== '') d.setHours(+h); return d }
  const [now, setNow] = useState(mk)
  useEffect(() => { const id = setInterval(() => setNow(mk()), 5 * 60 * 1000); return () => clearInterval(id) }, [])
  const t = today()
  const nx = events.filter(e => pd(endDate(e)) >= t).sort(byTime)[0]
  return (
    <header>
      <div className="wrap top">
        <div className="intro">
          <h1>รายการและปฏิทิน</h1>
          <p>จดนัดหมายไว้ที่นี่ แล้วกดส่งเข้าปฏิทินในโทรศัพท์ได้ทุกรายการ</p>
          <p className="todayline">
            <b>{DOWF[t.getDay()]} {t.getDate()} {MON[t.getMonth()]} {t.getFullYear() + 543}</b>
            {nx ? <> · นัดถัดไป {nx.title} ({pd(nx.date) <= t ? 'วันนี้' : fmtD(pd(nx.date))})</> : ' · ยังไม่มีนัดที่จะถึง'}
          </p>
          <div className="bar">
            <div className="tabs" role="tablist">
              <button id="tList" role="tab" aria-selected={view === 'list'} onClick={() => setView('list')}>รายการ</button>
              <button id="tCal" role="tab" aria-selected={view === 'cal'} onClick={() => setView('cal')}>ปฏิทิน</button>
            </div>
            <button className="new" id="addBtn" onClick={onAdd}><Ico d={['M12 5v14M5 12h14']} />เพิ่มรายการ</button>
            <button className="ghost" id="allBtn" onClick={onAll}>ส่งทั้งหมดเข้าปฏิทิน (.ics)</button>
            <input id="q" type="search" placeholder="ค้นหา" aria-label="ค้นหา" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        <Pixel t={t} now={now} />
      </div>
    </header>
  )
}

function Acts({ e, onIcs, onEdit }) {
  const ref = useRef(null)
  useEffect(() => {
    const f = ev => { const d = ref.current; if (d?.open && (!d.contains(ev.target) || ev.target.closest('.menu'))) d.open = false }
    document.addEventListener('click', f)
    return () => document.removeEventListener('click', f)
  }, [])
  return (
    <div className="acts">
      <details className="send" ref={ref}>
        <summary><CalIco />เพิ่มลงปฏิทินโทรศัพท์<Ico cls="i ch" d={['m6 9 6 6 6-6']} /></summary>
        <div className="menu">
          <a href={gLink(e)} target="_blank" rel="noopener">Google ปฏิทิน</a>
          <button onClick={() => onIcs(e)}>iPhone (.ics)</button>
          <a href={oLink(e)} target="_blank" rel="noopener">Outlook</a>
        </div>
      </details>
      <button onClick={() => onEdit(e)}>แก้ไข</button>
    </div>
  )
}

function List({ items, mode, setMode, q, onIcs, onEdit }) {
  const t = today()
  const l = mode === 'up' ? items.filter(e => pd(endDate(e)) >= t) : items
  let last = ''
  const rows = []
  for (const e of l) {
    const d = pd(e.date)
    const m = `${MON[d.getMonth()]} ${d.getFullYear() + 543}`
    if (m !== last) { rows.push(<h2 className="month" key={'m' + m}>{m}</h2>); last = m }
    rows.push(
      <article key={e.id} className={'ev' + (pd(endDate(e)) < t ? ' past' : '')}>
        <div className="date">
          <i style={{ background: color(e) }}>{MS[d.getMonth()]}<span className="perf" /></i>
          <b>{d.getDate()}</b><span>{DOW[d.getDay()]}</span>
        </div>
        <div>
          <h3>{e.title}</h3>
          <div className="meta">{when(e)}{e.place ? ' · ' + e.place : ''}</div>
          {e.note && <div className="note">{e.note}</div>}
          <Acts e={e} onIcs={onIcs} onEdit={onEdit} />
        </div>
      </article>
    )
  }
  return (
    <section id="vList">
      <div className="seg">
        <button id="sUp" aria-pressed={mode === 'up'} onClick={() => setMode('up')}>ที่จะถึง</button>
        <button id="sAll" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>ทั้งหมด</button>
      </div>
      <div id="list">
        {rows.length ? rows : <p className="empty">{q ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการ กด “เพิ่มรายการ” เพื่อเริ่ม'}</p>}
      </div>
    </section>
  )
}

function Cal({ items, onDay, onShow }) {
  const [cm, setCm] = useState(() => new Date(today().getFullYear(), today().getMonth(), 1))
  const move = n => setCm(new Date(cm.getFullYear(), cm.getMonth() + n, 1))
  const by = {}
  for (const e of items) {
    const d = pd(e.date), z = pd(endDate(e))
    for (let i = 0; d <= z && i < 62; i++) { (by[key(d)] ??= []).push(e); d.setDate(d.getDate() + 1) }
  }
  const s = new Date(cm); s.setDate(1 - cm.getDay())
  const t = +today()
  const cells = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(s); d.setDate(s.getDate() + i)
    if (i === 35 && d.getMonth() !== cm.getMonth()) break
    const k = key(d)
    cells.push(
      <div key={k} className={(d.getMonth() !== cm.getMonth() ? 'out' : '') + (+d === t ? ' today' : '')} onClick={() => onDay(k)}>
        <span className="n">{d.getDate()}</span>
        {(by[k] || []).map(e => (
          <button key={e.id} className="pill" style={{ background: color(e) }} aria-label={e.title}
            onClick={ev => { ev.stopPropagation(); onShow(e) }}>{e.title}</button>
        ))}
      </div>
    )
  }
  return (
    <section id="vCal">
      <div className="calhead">
        <button id="prev" aria-label="เดือนก่อน" onClick={() => move(-1)}><Ico d={['m15 18-6-6 6-6']} /></button>
        <h2>{MON[cm.getMonth()]} {cm.getFullYear() + 543}</h2>
        <button id="todayBtn" onClick={() => setCm(new Date(today().getFullYear(), today().getMonth(), 1))}>วันนี้</button>
        <button id="next" aria-label="เดือนถัดไป" onClick={() => move(1)}><Ico d={['m9 18 6-6-6-6']} /></button>
      </div>
      <div className="grid">
        {DOW.map(d => <div className="dow" key={d}>{d}</div>)}
        {cells}
      </div>
      <p className="status">แตะช่องวันเพื่อเพิ่มรายการ แตะแถบสีเพื่อดูรายละเอียด</p>
    </section>
  )
}

// หน้าต่าง <dialog> ที่เปิด/ปิดตาม prop
function Modal({ open, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])
  return <dialog ref={ref} onClose={onClose}>{open && children}</dialog>
}

function Form({ draft, setDraft, onSave, onCancel, onDelete }) {
  const [sure, setSure] = useState(false)
  const v = draft.v
  const set = (k, x) => setDraft({ ...draft, v: { ...v, [k]: x } })
  return (
    <form onSubmit={e => { e.preventDefault(); if (v.title.trim() && v.date) onSave() }}>
      <h2>{draft.id ? 'แก้ไขรายการ' : 'เพิ่มรายการ'}</h2>
      <label htmlFor="fName">ชื่อ</label>
      <input id="fName" autoFocus required maxLength={120} placeholder="เช่น นัดหมอฟัน" value={v.title} onChange={e => set('title', e.target.value)} />
      <div className="row">
        <div><label htmlFor="fDate">วันที่</label><input id="fDate" type="date" required value={v.date} onChange={e => set('date', e.target.value)} /></div>
        <div><label htmlFor="fEndDate">ถึงวันที่</label><input id="fEndDate" type="date" value={v.endDate} onChange={e => set('endDate', e.target.value)} /></div>
      </div>
      <label className="chk"><input id="fAll" type="checkbox" checked={v.allDay} onChange={e => set('allDay', e.target.checked)} /> ทั้งวัน</label>
      {!v.allDay && (
        <div className="row">
          <div><label htmlFor="fStart">เริ่ม</label><input id="fStart" type="time" value={v.start} onChange={e => set('start', e.target.value)} /></div>
          <div><label htmlFor="fEnd">สิ้นสุด</label><input id="fEnd" type="time" value={v.end} onChange={e => set('end', e.target.value)} /></div>
        </div>
      )}
      <label htmlFor="fPlace">สถานที่</label>
      <input id="fPlace" maxLength={200} value={v.place} onChange={e => set('place', e.target.value)} />
      <label htmlFor="fNote">รายละเอียด</label>
      <textarea id="fNote" rows={2} maxLength={1000} value={v.note} onChange={e => set('note', e.target.value)} />
      <label htmlFor="fRemind">เตือนในโทรศัพท์</label>
      <select id="fRemind" value={v.remind} onChange={e => set('remind', e.target.value)}>
        <option value="0">ไม่เตือน</option><option value="15">ก่อน 15 นาที</option><option value="60">ก่อน 1 ชั่วโมง</option><option value="1440">ก่อน 1 วัน</option>
      </select>
      <label>สี</label>
      <div className="cols">
        {COLORS.map(c => (
          <button type="button" key={c} style={{ background: PAL[c] }} aria-label={'สี' + CN[c]} aria-pressed={cid(v) === c} onClick={() => set('color', c)} />
        ))}
      </div>
      <div className="foot">
        <button className="save" type="submit">บันทึก</button>
        <button className="cancel" type="button" onClick={onCancel}>ยกเลิก</button>
        {draft.id && <button className="del" type="button" onClick={() => (sure ? onDelete() : setSure(true))}>{sure ? 'กดอีกครั้งเพื่อลบ' : 'ลบ'}</button>}
      </div>
    </form>
  )
}

export default function App() {
  const [events, setEvents] = useState(() => lsGet().map(e => ({ id: e.id, ...clean(e) })))
  const [view, setViewS] = useState(() => { try { return localStorage.getItem('planner-view') || 'list' } catch { return 'list' } })
  const [mode, setMode] = useState('up')
  const [q, setQ] = useState('')
  const [draft, setDraft] = useState(null) // { id, v } ฟอร์มที่เปิดอยู่
  const [shownId, setShownId] = useState(null)
  const [status, setStatus] = useState('บันทึกไว้ในเครื่องนี้ (localStorage)')

  const setView = v => { setViewS(v); try { localStorage.setItem('planner-view', v) } catch { /* ไม่มีที่เก็บ */ } }
  const commit = n => { lsSet(n); return n }
  const put = e => setEvents(l => commit(l.filter(x => x.id !== e.id).concat(e)))
  const remove = id => setEvents(l => commit(l.filter(x => x.id !== id)))
  const save = (name, l) => {
    if (!l.length) { setStatus('ยังไม่มีรายการที่จะถึง'); return }
    try { downloadIcs(name, l) } catch { setStatus('เบราว์เซอร์นี้ดาวน์โหลดไฟล์ไม่ได้ ใช้ปุ่ม Google แทนได้') }
  }

  const ql = q.trim().toLowerCase()
  const items = useMemo(
    () => events.filter(e => !ql || (e.title + ' ' + e.place + ' ' + e.note).toLowerCase().includes(ql)).sort(byTime),
    [events, ql]
  )

  const openForm = (e, day) => { setShownId(null); setDraft(e ? { id: e.id, v: { ...e } } : { id: null, v: blank(day) }) }
  const onIcs = e => save('event.ics', [e])
  const shown = events.find(e => e.id === shownId)

  const submit = () => {
    const v = draft.v
    const e = { id: draft.id || ('e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), ...clean({ ...v, title: v.title.trim(), place: v.place.trim(), note: v.note.trim() }) }
    setDraft(null); put(e); setStatus('บันทึกแล้ว')
  }
  const del = () => { const id = draft.id; setDraft(null); remove(id); setStatus('ลบแล้ว') }

  return (
    <>
      <Header events={events} view={view} setView={setView} q={q} setQ={setQ}
        onAdd={() => openForm(null)}
        onAll={() => save('my-calendar.ics', events.filter(e => pd(endDate(e)) >= today()))} />
      <main>
        <div className="wrap">
          {view === 'list'
            ? <List items={items} mode={mode} setMode={setMode} q={q} onIcs={onIcs} onEdit={e => openForm(e)} />
            : <Cal items={items} onDay={d => openForm(null, d)} onShow={e => setShownId(e.id)} />}
          <p className="status">{status}</p>
        </div>
      </main>
      <Modal open={!!draft} onClose={() => setDraft(null)}>
        {draft && <Form key={draft.id || 'new'} draft={draft} setDraft={setDraft} onSave={submit} onCancel={() => setDraft(null)} onDelete={del} />}
      </Modal>
      <Modal open={!!shown} onClose={() => setShownId(null)}>
        {shown && (
          <div>
            <h2 style={{ fontSize: 22 }}><span className="dot" style={{ background: color(shown) }} />{shown.title}</h2>
            <div className="meta">{fmtD(pd(shown.date))} · {when(shown)}{shown.place && <><br />{shown.place}</>}</div>
            {shown.note && <div className="note">{shown.note}</div>}
            <Acts e={shown} onIcs={onIcs} onEdit={e => openForm(e)} />
            <div className="foot">
              <button className="cancel" onClick={() => setShownId(null)}>ปิด</button>
              <button className="edit" onClick={() => openForm(shown)}>แก้ไข</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

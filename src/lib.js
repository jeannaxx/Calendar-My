// วันที่ ลิงก์ปฏิทิน ไฟล์ .ics และที่เก็บข้อมูล
export const pad = n => String(n).padStart(2, '0')

// ค่าที่บันทึกไว้ (คงเดิมเพื่อให้รายการเก่าโหลดได้) → สีที่แสดงจริง
export const COLORS = ['#ff4f93', '#f78fb3', '#c56cf0', '#1a1016', '#ff8a80', '#e0457b']
export const PAL = { '#ff4f93': '#d6246a', '#f78fb3': '#b0307c', '#c56cf0': '#7a3aad', '#1a1016': '#2a1c24', '#ff8a80': '#c2410c', '#e0457b': '#94204f' }
export const CN = { '#ff4f93': 'ชมพู', '#f78fb3': 'บานเย็น', '#c56cf0': 'ม่วง', '#1a1016': 'ดำ', '#ff8a80': 'ส้มอิฐ', '#e0457b': 'แดงเลือดหมู' }
export const MON = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
export const MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
export const DOW = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
export const DOWF = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์']

export const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const at = (date, t) => { const d = pd(date); const [h, m] = (t || '0:0').split(':').map(Number); d.setHours(h, m); return d }
export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
export const endDate = e => (e.endDate && e.endDate >= e.date ? e.endDate : e.date)
export const fmtD = d => `${d.getDate()} ${MS[d.getMonth()]} ${d.getFullYear() + 543}`
export const when = e => {
  const multi = endDate(e) !== e.date
  const s = multi ? `${fmtD(pd(e.date))} – ${fmtD(pd(endDate(e)))}` : ''
  if (e.allDay) return (s ? s + ' · ' : '') + 'ทั้งวัน'
  return (s ? s + ' · ' : '') + `${e.start}–${e.end} น.`
}

const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
const ymd = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
export const span = e => {
  if (e.allDay) { const a = pd(e.date), b = pd(endDate(e)); b.setDate(b.getDate() + 1); return { a, b, s: ymd(a), t: ymd(b) } }
  const a = at(e.date, e.start); let b = at(endDate(e), e.end)
  if (b <= a) b = new Date(a.getTime() + 36e5)
  return { a, b, s: utc(a), t: utc(b) }
}
export const byTime = (a, b) => span(a).a - span(b).a

export const gLink = e => {
  const x = span(e)
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: x.s + '/' + x.t, details: e.note || '', location: e.place || '' })
}
export const oLink = e => {
  const x = span(e)
  return 'https://outlook.live.com/calendar/0/deeplink/compose?' + new URLSearchParams({ subject: e.title, startdt: x.a.toISOString(), enddt: x.b.toISOString(), body: e.note || '', location: e.place || '', allday: e.allDay ? 'true' : 'false', path: '/calendar/action/compose', rru: 'addevent' })
}
const ie = s => String(s || '').replace(/[\\,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n')
const vev = e => {
  const x = span(e)
  const dt = e.allDay ? [`DTSTART;VALUE=DATE:${x.s}`, `DTEND;VALUE=DATE:${x.t}`] : [`DTSTART:${x.s}`, `DTEND:${x.t}`]
  const r = +e.remind ? ['BEGIN:VALARM', `TRIGGER:-PT${e.remind}M`, 'ACTION:DISPLAY', `DESCRIPTION:${ie(e.title)}`, 'END:VALARM'] : []
  return ['BEGIN:VEVENT', `UID:${e.id}@planner`, `DTSTAMP:${utc(new Date())}`, ...dt, `SUMMARY:${ie(e.title)}`, `DESCRIPTION:${ie(e.note)}`, `LOCATION:${ie(e.place)}`, ...r, 'END:VEVENT'].join('\r\n')
}
export const ics = l => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//planner//TH', 'CALSCALE:GREGORIAN', ...l.map(vev), 'END:VCALENDAR'].join('\r\n')

export const cid = e => (COLORS.includes(e.color) ? e.color : COLORS[0])
export const color = e => PAL[cid(e)]
export const lsGet = () => { try { return JSON.parse(localStorage.getItem('planner-events') || '[]') } catch { return [] } }
export const lsSet = l => { try { localStorage.setItem('planner-events', JSON.stringify(l)) } catch { /* ไม่มีที่เก็บ */ } }
export const clean = o => ({
  title: String(o.title || '').slice(0, 120),
  date: /^\d{4}-\d\d-\d\d$/.test(o.date) ? o.date : key(today()),
  endDate: /^\d{4}-\d\d-\d\d$/.test(o.endDate || '') ? o.endDate : '',
  allDay: !!o.allDay,
  start: /^\d\d:\d\d$/.test(o.start) ? o.start : '09:00',
  end: /^\d\d:\d\d$/.test(o.end) ? o.end : '10:00',
  place: String(o.place || ''),
  note: String(o.note || ''),
  remind: String(o.remind ?? '60'),
  color: o.color || COLORS[0],
})
export const blank = day => ({ title: '', date: day || key(today()), endDate: '', allDay: false, start: '09:00', end: '10:00', place: '', note: '', remind: '60', color: COLORS[0] })

export function downloadIcs(name, list) {
  const u = URL.createObjectURL(new Blob([ics(list)], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = u; a.download = name
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 4000)
}

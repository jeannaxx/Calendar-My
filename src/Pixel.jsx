// ฉากห้องแบบพิกเซลในแถบหัวเว็บ: หน้าต่าง กระถางต้นไม้ ปฏิทินฉีกแขวนผนัง
// ตัวเลขบนปฏิทินวาดเป็นพิกเซลตามวันที่จริง สีทั้งหมดมาจากตัวแปร CSS จึงเปลี่ยนตามโหมดสว่าง/มืด
const FONT = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111']

// ตัวเลข 5x7 สำหรับวันที่ตัวใหญ่
const BIG = ['01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100010001000100011111', '11111000100010000010000011000101110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010001001100']
// สีประจำวันแบบไทย อาทิตย์ถึงเสาร์
const WCOL = ['#e5484d', '#f2c230', '#ec6fa8', '#3fa465', '#f08a24', '#3d8bd9', '#8e5cc9']

// ช่วงเวลา: เช้า 5–10 · กลางวัน 10–16 · เย็น 16–19 · กลางคืน 19–5
const phase = d => { const h = d.getHours(); return h >= 5 && h < 10 ? 'morning' : h < 16 && h >= 10 ? 'day' : h < 19 && h >= 16 ? 'evening' : 'night' }
const SKY = {
  morning: { sky: '#cfe9f7', low: '#ffd9c2', sun: '#ffd166', sunAt: [11, 22], cloud: '#ffffff' },
  day: { sky: '#8fd0f2', low: '#b5e1f7', sun: '#ffd166', sunAt: [11, 11], cloud: '#ffffff' },
  evening: { sky: '#f4a46b', low: '#e8657a', sun: '#ffe08a', sunAt: [24, 22], cloud: '#ffc7a8' },
  night: { sky: '#1d2550', low: '#2a3266', moon: '#f4e7b0', star: '#ffe9a8', cloud: '#2f3a72' },
}
export { phase }

export default function Pixel({ t, now = new Date() }) {
  const rects = []
  const r = (x, y, w, h, f) => rects.push([x, y, w, h, f])
  const num = (str, x, y, k, f) => {
    for (const ch of str) {
      const g = FONT[+ch]
      for (let i = 0; i < 15; i++) if (g[i] === '1') r(x + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, f)
      x += 4 * k
    }
  }
  const big = (str, x, y, k, f) => {
    for (const ch of str) {
      const g = BIG[+ch]
      for (let i = 0; i < 35; i++) if (g[i] === '1') r(x + (i % 5) * k, y + Math.floor(i / 5) * k, k, k, f)
      x += 6 * k
    }
  }
  const ink = 'var(--ink)', acc = 'var(--acc)', paper = 'var(--card)'
  const shade = 'color-mix(in srgb,var(--ink) 18%,var(--card))'
  const sh = 'color-mix(in srgb,var(--bink) 20%,transparent)'
  const frame = 'color-mix(in srgb,var(--bink) 55%,var(--band))'
  const frame2 = 'color-mix(in srgb,var(--bink) 70%,var(--band))'
  const leaf = '#4f9a5a', leaf2 = '#2f6e3d', pot = '#c2410c', pot2 = '#93310a'

  // หน้าต่าง: กลางวันเห็นฟ้ากับเมฆ กลางคืนเห็นดาวกับพระจันทร์
  r(6, 6, 30, 28, frame)
  // ท้องฟ้าเปลี่ยนตามเวลาที่เข้าเว็บ
  const S = SKY[phase(now)]
  r(8, 8, 26, 24, S.sky); r(8, 26, 26, 6, S.low)
  if (S.sun) {
    const [sx, sy] = S.sunAt
    r(sx, sy, 5, 5, S.sun); r(sx + 1, sy - 1, 3, 1, S.sun); r(sx + 1, sy + 5, 3, 1, S.sun); r(sx - 1, sy + 1, 1, 3, S.sun); r(sx + 5, sy + 1, 1, 3, S.sun)
  }
  if (S.moon) { r(11, 10, 4, 1, S.moon); r(10, 11, 6, 4, S.moon); r(11, 15, 4, 1, S.moon); r(12, 12, 1, 1, '#d9c98a'); r(14, 13, 1, 1, '#d9c98a') }
  if (S.cloud) {
    r(24, 12, 7, 2, S.cloud); r(26, 11, 3, 1, S.cloud)
    r(11, 22, 8, 2, S.cloud); r(13, 21, 3, 1, S.cloud)
  }
  if (S.star) for (const [x, y] of [[29, 10], [31, 17], [12, 28], [26, 27], [18, 12], [23, 21]]) r(x, y, 1, 1, S.star)
  r(20, 8, 2, 24, frame); r(8, 19, 26, 2, frame)
  r(4, 34, 34, 2, frame2)

  // กระถางต้นไม้วางบนพื้น
  const px = 5, py = 10
  r(36 + px, 31 + py, 10, 1, pot2); r(36 + px, 32 + py, 10, 6, pot); r(37 + px, 37 + py, 8, 1, pot2); r(37 + px, 33 + py, 1, 3, '#e0622a')
  r(40 + px, 22 + py, 2, 9, leaf2); r(36 + px, 24 + py, 4, 2, leaf); r(35 + px, 23 + py, 3, 2, leaf); r(42 + px, 25 + py, 4, 2, leaf); r(44 + px, 24 + py, 3, 2, leaf); r(38 + px, 28 + py, 2, 2, leaf); r(42 + px, 28 + py, 3, 2, leaf)
  r(39 + px, 18 + py, 4, 4, acc); r(40 + px, 19 + py, 2, 2, '#ffd166'); r(38 + px, 19 + py, 1, 2, acc); r(43 + px, 19 + py, 1, 2, acc)

  // ปฏิทินฉีกแขวนตะปู: กระดาษขาวเหมือนของจริงทุกโหมด
  const x0 = 58, W = 28
  const pap = '#fffaf7', pshade = '#eadfe3', pedge = '#d6c6cd', pink = '#1a1016', metal = '#3a2c33', ring = '#cfc2c8'
  const str = 'color-mix(in srgb,var(--bink) 65%,var(--band))'
  r(x0 + 13, 1, 2, 2, str)
  for (let i = 0; i < 8; i++) { const yy = 3 + Math.floor(i / 2); r(x0 + 12 - i, yy, 1, 1, str); r(x0 + 15 + i, yy, 1, 1, str) }
  r(x0 + 2, 11, W, 34, sh)                                  // เงา
  r(x0, 7, W, 2, metal); r(x0 + 5, 6, 2, 3, ring); r(x0 + 21, 6, 2, 3, ring)   // ห่วงโลหะ
  r(x0, 9, W, 6, acc)                                       // หัวปฏิทิน
  const y = String(t.getFullYear() + 543)
  num(y, x0 + Math.round((W - (y.length * 4 - 1)) / 2), 10, 1, 'var(--onacc)')
  r(x0, 15, W, 26, pap)                                     // แผ่นวันนี้
  for (let x = x0; x < x0 + W; x += 2) r(x, 15, 1, 1, pshade) // รอยปรุจากแผ่นที่ฉีกไปแล้ว
  r(x0 + W - 1, 16, 1, 25, pshade)
  r(x0, 41, W, 1, pedge); r(x0 + 1, 42, W - 1, 1, pshade); r(x0 + 2, 43, W - 2, 1, pedge) // ขอบกระดาษซ้อนเป็นปึก
  const d = String(t.getDate()), k = 2, dw = d.length * 6 * k - k
  big(d, x0 + Math.floor((W - dw) / 2), 18, k, pink)
  r(x0 + 4, 35, W - 8, 2, WCOL[t.getDay()])               // แถบสีประจำวัน
  r(x0 + 8, 38, W - 16, 1, pshade)

  // เศษกระดาษที่ฉีกออกตกอยู่บนพื้น และหัวใจลอย
  r(54, 46, 4, 2, pap); r(55, 45, 2, 1, pap)
  const hx = 89, hy = 14
  r(hx, hy, 2, 1, acc); r(hx + 3, hy, 2, 1, acc); r(hx - 1, hy + 1, 7, 2, acc); r(hx, hy + 3, 5, 1, acc); r(hx + 1, hy + 4, 3, 1, acc); r(hx + 2, hy + 5, 1, 1, acc)

  return (
    <svg className="scene" viewBox="0 0 96 48" preserveAspectRatio="xMidYMax meet" role="img" aria-label="ภาพพิกเซลห้อง มีหน้าต่าง กระถางดอกไม้ และปฏิทินฉีกของวันนี้แขวนบนผนัง">
      {rects.map(([x, y, w, h, f], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={f} />)}
    </svg>
  )
}

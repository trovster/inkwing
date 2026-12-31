import { fields, type Flight, clamp } from './flight'
import { random, surface } from './ink'

export const el = (id: string) => document.getElementById(id)!
const ctx = (id: string) => (el(id) as HTMLCanvasElement).getContext('2d')!
export function paper() {
  document.fonts.ready.then(() => faces.clear())
  const r = random(873)
  const c = surface(720, 150)
  for (let i = 0; i < 550; i++) {
    const y = r() * 112
    c.lineWidth = 1 + r() * 10
    c.strokeStyle = '#131313'
    c.beginPath()
    c.moveTo(45 - y * 0.2 + r() * 60 - r() ** 3 * 31, 23 + y + r() * 7)
    c.lineTo(670 - y * 0.27 - r() * 66 + r() ** 3 * 49, 10 + y + r() * 7)
    c.stroke()
  }
  el('app').style.setProperty('--brush', 'url(' + c.canvas.toDataURL() + ')')
}

type C = CanvasRenderingContext2D
const tau = Math.PI * 2
function stroke(c: C, x: number, y: number, u: number, v: number, width: number, col = '#171717', bow = 1) {
  c.strokeStyle = col
  c.lineWidth = width
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo((x + u) * 0.5 + bow, (y + v) * 0.5 - bow, u, v)
  c.stroke()
}
function ring(c: C, radius: number, w: number, seed: number) {
  const r = random(seed)
  c.beginPath()
  for (let j = 0; j <= 110; j++) {
    const a = (j * tau) / 110
    const len = radius + 1.36 * Math.sin(a * 4 + seed) + 1.83 * Math.cos(a * 3) + r() * 2.45
    c.lineTo(Math.cos(a) * len, Math.sin(a) * len)
  }
  c.closePath()
  c.lineWidth = w
  c.strokeStyle = '#151515'
  c.stroke()
}
function bezel(seed: number) {
  const c = surface(400, 400),
    r = random(seed)
  c.translate(200, 200)
  c.fillStyle = '#fdfdfb'
  c.beginPath()
  c.arc(0, 0, 189, 0, tau)
  c.fill()
  c.save()
  c.clip()
  for (let i = 0; i < 650; i++) {
    const x = 400 * r() - 200,
      y = 400 * r() - 200
    stroke(c, x, y, x + 25, y - 37, 0.65 + r() * 0.85, '#16161612', r() * 2)
  }
  c.restore()
  ring(c, 190, 7, seed)
  ring(c, 185, 2, seed + 3)
  ring(c, 172, 3, seed + 8)
  for (let j = 0; j < 310; j++) {
    const a = r() * tau
    c.save()
    c.rotate(a)
    stroke(c, -7, -170 - r() * 5, 8, -183 - r() * 11, 1 + r() * 2, j % 3 ? '#111a' : '#1115')
    c.restore()
  }
  for (let j = 0; j < 28; j++) {
    const a = r() * tau
    c.beginPath()
    c.arc(r() * 9 - 4, r() * 9 - 4, 174 + 19 * r(), a, a + 0.05 + r() * 0.85)
    c.strokeStyle = '#111'
    c.lineWidth = r() * 2.4
    c.stroke()
  }
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillStyle = '#111'
  return c
}
const faces = new Map<string, HTMLCanvasElement>()
function face(max: number, label: string, unit: string) {
  const c = bezel(max),
    r = random(max)
  for (let j = 0; j <= 40; j++) {
    const a = (j / 40 - 0.5) * 4.19
    c.save()
    c.rotate(a)
    stroke(c, r() * 3 - 1, -166, r() * 3 - 1, j % 5 ? -150 : -132, j % 5 ? 3.4 : 7)
    if (!(j % 5)) {
      stroke(c, 4, -169, 4, -135, 1.8)
      c.translate(0, -113)
      c.rotate(-a + (r() - 0.5) * 0.1)
      c.font = '700 31px "Barlow Condensed"'
      c.fillText(String((j * max) / 40 / (max > 1000 ? 100 : 1)), 0, 0)
    }
    c.restore()
  }
  c.font = '700 26px "Barlow Condensed"'
  c.fillText(label, 0, -55)
  c.fillText(max > 1000 ? '×100 ' + unit : unit, 0, 137)
  for (let i = 0; i < 68; i++) {
    const x = -65 + i * 2
    stroke(c, x - 3, 61 + r() * 4, x + 2, 114 + r() * 5, 4.6, '#171717', r() * 2)
  }
  return c.canvas
}
function start(c: C, base: HTMLCanvasElement) {
  c.resetTransform()
  c.clearRect(0, 0, 400, 400)
  c.drawImage(base, 0, 0)
  c.translate(200, 200)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
}
function dial(c: C, n: number, max: number, label: string, unit: string) {
  if (!faces.has(label)) faces.set(label, face(max, label, unit))
  start(c, faces.get(label)!)
  c.fillStyle = '#fff'
  c.font = '700 49px "Barlow Condensed"'
  c.fillText(String(Math.round(n)), 0, 91, 111)
  c.rotate((Math.min(n / max, 1) - 0.5) * 4.19)
  c.beginPath()
  c.moveTo(0, -146)
  c.lineTo(10, 38)
  c.lineTo(-10, 38)
  c.closePath()
  c.strokeStyle = 'white'
  c.lineWidth = 3
  c.stroke()
  c.fillStyle = '#111'
  c.fill()
  stroke(c, 0, -114, -6, -8, 1.7, '#eee')
  c.beginPath()
  c.arc(0, 0, 17, 0, tau)
  c.fill()
  c.fillStyle = 'white'
  c.beginPath()
  c.arc(0, 0, 7, 0, tau)
  c.fill()
}
function horizon(c: C, pitch: number, bank: number) {
  if (!faces.has('horizon')) {
    const bezelArt = bezel(39)
    for (let j = -6; j <= 6; j++) {
      bezelArt.save()
      bezelArt.rotate((j * Math.PI) / 18)
      stroke(bezelArt, 0, -168, 0, j % 3 === 0 ? -137 : -149, j % 3 === 0 ? 6 : 3)
      bezelArt.restore()
    }
    ring(bezelArt, 133, 3, 24)
    faces.set('horizon', bezelArt.canvas)
    const ground = surface(360, 360),
      r = random(163)
    ground.fillStyle = '#929292'
    ground.fillRect(0, 0, 360, 360)
    for (let i = 0; i < 1200; i++) {
      const x = r() * 440 - 40,
        y = r() * 460 - 50
      stroke(ground, x, y, x + 32, y - 48, 1 + r(), i % 3 ? '#18181882' : '#fff7', r() * 4)
    }
    faces.set('earth', ground.canvas)
  }
  start(c, faces.get('horizon')!)
  // The aircraft reference stays fixed. Rotate the world opposite the bank,
  // then displace the pitch ladder along the rotated vertical.
  c.save()
  c.beginPath()
  c.arc(0, 0, 132, 0, tau)
  c.clip()
  c.rotate(-bank)
  c.translate(0, pitch * 196)
  c.drawImage(faces.get('earth')!, -180, 0)
  stroke(c, -160, 0, 160, 0, 6, '#111', 2)
  stroke(c, -147, -4, 147, -3, 1.8)
  for (let j = -7; j <= 7; j++)
    if (j) {
      const y = ((j * Math.PI) / 18) * 196,
        len = j % 2 ? 27 : 58
      stroke(c, -len, y, len, y, 4, j > 0 ? '#fff' : '#292929')
      if (!(j % 2)) {
        c.fillStyle = j > 0 ? '#fff' : '#111'
        c.font = '700 23px "Barlow Condensed"'
        for (const side of [-1, 1]) c.fillText(String(Math.abs(j * 10)), side * 77, y)
      }
    }
  c.restore()
  c.save()
  c.rotate(-bank)
  c.beginPath()
  c.moveTo(0, -151)
  c.lineTo(-12, -121)
  c.lineTo(12, -121)
  c.fillStyle = '#121212'
  c.fill()
  c.restore()
  c.lineJoin = 'round'
  for (const side of [-1, 1]) {
    for (const w of [17, 10]) {
      c.lineWidth = w
      c.strokeStyle = w === 17 ? 'white' : '#111'
      c.beginPath()
      c.moveTo(side * 116, 0)
      c.lineTo(side * 42, 0)
      c.lineTo(side * 42, 18)
      c.stroke()
    }
  }
  c.beginPath()
  c.arc(0, 0, 10, 0, tau)
  c.strokeStyle = 'white'
  c.lineWidth = 5
  c.stroke()
  c.fillStyle = '#111'
  c.fill()
}
function compass(f: Flight) {
  const c = ctx('compass'),
    heading = (f.heading * 180) / Math.PI
  c.resetTransform()
  c.clearRect(0, 0, 960, 144)
  c.translate(480, 0)
  c.fillStyle = '#161616'
  stroke(c, -480, 101, 480, 101, 3.4, '#161616', -4)
  stroke(c, -470, 104, 331, 102, 1.4)
  const r = random(21)
  c.textAlign = 'center'
  for (let j = Math.floor(heading / 5) - 16; j <= heading / 5 + 16; j++) {
    const x = (j * 5 - heading) * 6.35,
      idx = ((j % 72) + 72) % 72
    const long = idx % 9 === 0
    stroke(c, x, 104, x + r() * 3 - 1, 101 - (long ? 27 : idx % 3 === 0 ? 20 : 11), long ? 5 : 3)
    if (long) stroke(c, x + 3, 101, x + 4, 71, 1.4)
    if (long) {
      c.font = '700 41px "Barlow Condensed"'
      c.fillText(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][idx / 9], x, 63)
    }
  }
  c.beginPath()
  c.moveTo(0, 88)
  c.lineTo(16, 124)
  c.lineTo(-16, 124)
  c.fill()
  const x = clamp(((f.offset * 180) / Math.PI) * 6.35, -380, 380)
  c.translate(x, 101)
  c.rotate(Math.PI / 4)
  c.fillRect(-8, -8, 16, 16)
}
let last = ''
export function hud(f: Flight, touch: boolean) {
  const dest = fields[f.target],
    face = el('action')
  el('app').dataset.phase = f.phase
  el('destination').textContent = dest.name
  el('distance').textContent =
    f.distance < 1000 ? Math.round(f.distance) + ' m' : (f.distance / 1000).toFixed(1) + ' km'
  for (const id of ['prev', 'next']) (el(id) as HTMLButtonElement).disabled = f.approach || f.phase === 'landing'
  compass(f)
  horizon(ctx('horizon'), f.pitch + 0.111 * (1 - clamp(f.speed / 30, 0, 1)), f.bank)
  const flapButton = el('flaps') as HTMLButtonElement
  flapButton.disabled = f.approach || f.phase === 'landing'
  flapButton.textContent = 'Flaps ' + Math.round(f.flaps) + '°'
  flapButton.classList.toggle('deployed', f.flapTarget > 0)
  dial(ctx('speed'), f.speed * 1.94384, 160, 'SPEED', 'KTS')
  dial(ctx('alt'), f.height * 3.28084, 3200, 'ALT', 'FT')
  const place = fields[f.home].name
  const ready = f.phase === 'ready',
    parked = f.phase === 'parked'
  const w = touch ? '' : '<kbd>W</kbd> '
  let text = '',
    btn = ''
  if (ready || parked || f.phase === 'roll') {
    text = parked
      ? 'Landed at ' + place + ' · ' + f.visited.size + '/3'
      : place + '  ·  RWY ' + (Math.cos(f.heading) > 0 ? '36' : '18')
    btn = 'Hold ' + w + 'to take off'
  } else if (f.phase === 'landing') text = 'Landed at ' + place
  else if (f.phase === 'flight') {
    if (f.stalled) text = touch ? 'STALL · Power up and dive' : 'STALL · W + ↓ to recover'
    else if (f.speed < f.stallSpeed + 4 && !f.approach) text = 'Low speed · Add power'
    else if (f.canAssist || f.approach)
      btn = (touch ? '' : '<kbd>Space</kbd> ') + (f.approach ? 'Cancel landing' : 'Land plane')
    else if (f.distance < 1300) text = 'Circle back for approach'
    else if (Math.hypot(f.x - 900, f.z + 1500) > 4650) text = 'Valley edge · Turn back'
  }
  el('place').classList.toggle('warning', f.stalled)
  el('place').textContent = text
  if (last !== btn) {
    face.innerHTML = btn
    last = btn
  }
}

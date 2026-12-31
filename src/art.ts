import { random, surface, texture } from './ink.ts'

type Ctx = CanvasRenderingContext2D
function stroke(c: Ctx, x: number, y: number, u: number, v: number, w = 1, color = '#171717') {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
export function pine(seed: number) {
  const c = surface(256, 512),
    r = random(seed)
  c.fillStyle = '#252525'
  c.fillRect(124, 26, 8, 486)
  for (let j = 0; j < 74; j++) {
    const y = 433 - j * 5.6,
      x = 128 + 3 * Math.sin(j * 0.3)
    for (const s of [-1, 1]) {
      const width = s * (15 + y * 0.22) * (0.45 + r() * 0.65)
      const yy = y + Math.abs(width) * (0.2 + r() * 0.44)
      const color = r() < 0.15 ? '#555' : '#202020'
      stroke(c, x, y, x + width, yy, 3, color)
      for (let i = 0; i < 40; i++) {
        const t = r(),
          u = x + t * width,
          v = y + (yy - y) * t
        const l = (0.3 + r()) * (14 + Math.abs(width) * 0.24) * (1.25 - t * 0.8)
        stroke(c, u, v, u + s * l * (0.2 + r() * 0.52), v + l * (r() - 0.78), 1 + r() * 4, color)
        if (i % 3 === 0) stroke(c, u, v - 5, u + s * l * 0.5, v - l * 0.64, 1.3, '#eee')
      }
    }
  }
  return texture(c)
}

export function cloud(seed: number) {
  const c = surface(1024, 512),
    r = random(seed)
  // Scalloped outline, cloudy wash and broken contours along the shaded base.
  const lobes = [
    [-0.03, 0.75, 0.055],
    [0.052, 0.69, 0.08],
    [0.126, 0.61, 0.112],
    [0.22, 0.59, 0.106],
    [0.282, 0.49, 0.123],
    [0.39, 0.46, 0.185],
    [0.53, 0.38, 0.241],
    [0.68, 0.49, 0.161],
    [0.774, 0.58, 0.14],
    [0.86, 0.674, 0.112],
    [0.946, 0.716, 0.057],
  ]
  const puffs = lobes.map(([x, y, radius]) => [
    86 + x * 852,
    y * 485 + (r() - 0.5) * 60,
    radius * 650 * (r() * 0.25 + 0.88),
  ])
  const body = () => {
    c.beginPath()
    c.ellipse(506, 374, 457, 61, 0, 0, Math.PI * 2)
    for (const [x, y, l] of puffs) {
      c.moveTo(x + l, y)
      c.arc(x, y, l, 0, Math.PI * 2)
    }
  }
  const g = c.createLinearGradient(0, 200, 0, 434)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.6, '#fafafa')
  g.addColorStop(1, '#d1d1d1')
  body()
  c.strokeStyle = '#666'
  c.lineWidth = 4
  c.stroke()
  c.fillStyle = g
  c.fill()
  c.save()
  c.clip()
  for (let i = 0; i < 1400; i++) {
    const x = r() * 1010,
      y = 340 + r() * 99,
      l = r() * 47
    stroke(c, x, y, x + l * 1.5, y - l * 0.43, 1, '#5552')
  }
  c.restore()
  for (const [x, y, l] of puffs) {
    for (let i = 0; i < 6; i++) {
      const a = (r() * 1.66 + 0.45) * Math.PI
      c.beginPath()
      c.arc(x + (r() - 0.5) * 9, y + (r() - 0.5) * 10, l * (0.88 + r() * 0.19), a, a + r() * 0.9)
      c.strokeStyle = i % 2 ? '#888' : '#aaa'
      c.lineWidth = 0.7 + r() * 1.4
      c.stroke()
    }
  }
  for (let i = 0; i < 45; i++) {
    const x = r() * 900,
      y = 386 + r() * 73
    stroke(c, x, y, x + 15 + r() * 118, y - r() * 5, r() * 2, '#777')
  }
  return texture(c)
}

export function mountains(seed: number) {
  const c = surface(3072, 768),
    r = random(seed)
  // A jagged skyline, then branching rock faces cut out of the snow.
  for (let layer = 0; layer < 3; layer++) {
    const y: number[] = [],
      base = 200 + layer * 148
    y[0] = y[3072] = base + 123
    function split(a: number, b: number) {
      if (b - a < 2) return
      const m = (a + b) >> 1
      y[m] = (y[a] + y[b]) / 2 + (r() - 0.5) * Math.pow(Math.min(320, b - a), 0.76) * 1.13
      split(a, m)
      split(m, b)
    }
    for (let i = 0; i < 16; i++) {
      if (i < 15) y[(i + 1) * 192] = base + Math.sin(i * 1.6 + seed) * 53 + r() * 145
      split(i * 192, i * 192 + 192)
    }
    c.beginPath()
    c.moveTo(0, 768)
    for (let x = 0; x <= 3072; x++) c.lineTo(x, y[x])
    c.lineTo(3072, 768)
    c.closePath()
    const g = c.createLinearGradient(0, base + 55, 0, base + 290)
    g.addColorStop(0, ['#fafafa', '#ededed', '#ccc'][layer])
    g.addColorStop(1, '#f6f6f6')
    c.fillStyle = g
    c.fill()
    c.strokeStyle = ['#999', '#777', '#555'][layer]
    c.lineWidth = 2
    c.stroke()
    c.save()
    c.clip()
    for (let i = 0; i < 170; i++) {
      const x = Math.floor(r() * 3072),
        h = 25 + r() * 200,
        v = y[x] + r() * 32,
        s = r() < 0.76 ? 1 : -1
      const w = r() * h * 0.52
      for (let k = 0; k < w; k += 1 + r() * 2) {
        let a = x,
          b = v
        const n = 5 + r() * 17
        for (let j = 1; j < n; j++) {
          const u = a + s * (h * 0.035 + k / 12 + r() * 10 - 5),
            d = b + h * 0.059
          stroke(c, a, b, u, d, r() * 2.1, ['#7775', '#5557', '#38383864'][layer])
          a = u
          b = d
        }
      }
    }
    for (let i = 0; i < 4000; i++) {
      const x = Math.floor(r() * 3072),
        v = y[x] + r() * 170
      stroke(c, x, v, x + 3 + r() * 21, v + r() * 24, 1.2, '#6665')
    }
    c.restore()
  }
  return texture(c)
}

export function runway(forest: boolean) {
  const c = surface(1024, 2048),
    r = random(195)
  c.fillStyle = forest ? '#cacaca' : '#bcbcbc'
  c.fillRect(0, 0, 1024, 2048)
  for (let j = 0; j < 43000; j++) {
    const x = r() * 1024,
      y = r() * 2048
    c.fillStyle = r() < 0.6 ? '#fff3' : '#1112'
    c.fillRect(x, y, 1 + r() * 3, 1 + r() ** 4 * 19)
  }
  for (let i = 0; i < 390; i++) {
    let x = r() * 1024,
      y = r() * 2048
    for (let j = 0; j < 6; j++) {
      const u = x + (r() - 0.5) * 6,
        v = y + r() * 29
      stroke(c, x, y, u, v, r() * 2.6, r() < 0.45 ? '#fff4' : '#3334')
      x = u
      y = v
    }
  }
  for (const x of [31, 977]) {
    c.fillStyle = '#fefefe'
    c.fillRect(x, 0, 16, 2048)
    stroke(c, x, 0, x, 2048, 2, '#333')
    for (let j = 0; j < 90; j++) {
      const y = r() * 2048,
        u = x - 9 + r() * 28
      stroke(c, u, y, u + r() * 4, y + r() * 80, r() * 2.2, '#3338')
    }
  }
  for (let j = 0; j < 2; j++) {
    c.fillStyle = '#fff'
    c.fillRect(499, j * 1024, 26, 524)
    for (let i = 0; i < 60; i++) {
      const y = r() * 480 + j * 1024,
        x = 495 + r() * 34
      stroke(c, x, y, x + r() * 2, y + r() * 48, r() * 2, '#3335')
    }
  }
  const t = texture(c)
  t.wrapT = 1000
  return t
}
export function meadow() {
  const c = surface(1024, 1024),
    r = random(73)
  c.fillStyle = '#e4e4e4'
  c.fillRect(0, 0, 1024, 1024)
  for (let j = 0; j < 3500; j++) {
    const x = r() * 1024,
      y = r() * 1024
    for (let i = 0; i < 6; i++) {
      const a = x + r() * 16,
        b = y + r() * 12
      stroke(c, a, b, a + r() * 9, b + r() * 6, 1.3, r() < 0.5 ? '#5555' : '#fff9')
    }
  }
  return texture(c)
}

import { villages, towns } from './towns.ts'
import type { Obstacles } from './obstacles'
import * as T from 'three'
import { fields, clamp, type Flight } from './flight.ts'
import { cloud, mountains, pine, meadow, runway } from './art.ts'
import { Ink, random, sheet, surface, texture, type P } from './ink.ts'

function hangar(p: Ink, x: number, z: number, w: number) {
  const h = w * 0.34,
    d = w * 0.78
  p.box(x, h / 2, z, w, h, d, 235, 0.076)
  for (const s of [-1, 1]) {
    const a: P = [x + s * w * 0.55, h - 0.1, z + d * 0.55],
      b: P = [x, h * 1.48, z + d * 0.55]
    const e: P = [a[0], a[1], z - d * 0.55],
      f: P = [x, b[1], e[2]]
    p.quad(a, b, f, e, s === 1 ? 113 : 68)
    p.stroke([a, b, f, e, a], 0.114)
    p.tri([x + s * w * 0.5, h, z + d * 0.5], [x, h * 1.48, z + d * 0.5], [x, h, z + d * 0.5], 233)
    for (let i = 0; i < 18; i++) {
      const u = z - d * 0.54 + i * d * 0.062
      p.line([a[0], a[1] + 0.04, u], [x, b[1] + 0.04, u], 0.042, 27)
      p.line([x + s * w * 0.501, 0, u], [x + s * w * 0.501, h, u], 0.022, 94)
    }
  }
  const front = z + d * 0.5 + 0.025
  p.box(x, h * 0.424, front, w * 0.8, h * 0.85, 0.1, 24, 0.064)
  for (let i = -6; i <= 6; i++) {
    const u = x + i * w * 0.062
    p.box(u, h * 0.79, front + 0.06, w * 0.05, h * 0.087, 0.03, 199)
    if (i < -1 || i > 4) {
      p.box(u, h * 0.36, front + 0.06, w * 0.059, h * 0.7, 0.042, 163, 0.023)
      for (let j = 0; j < 3; j++)
        p.line([u + 0.16 * j, 0.12, front + 0.09], [u + 0.16 * j, h * 0.67, front + 0.09], 0.016, 97)
    }
  }
  p.box(x, h * 1.18, front, w * 0.17, h * 0.13, 0.05, 21, 0.052)
}
function tower(p: Ink, x: number, z: number) {
  p.box(x, 4.5, z, 4.4, 9, 4.4, 233, 0.074)
  for (let i = 0; i < 3; i++) {
    p.box(x, i * 2.4 + 2, z + 2.22, 2.6, 0.84, 0.08, 29, 0.04)
    p.box(x + 2.22, i * 2.4 + 2, z, 0.09, 1, 2, 39)
    p.box(x, i * 2.4 + 0.96, z, 4.46, 0.08, 4.46, 74)
  }
  p.box(x, 9, z, 6.7, 0.33, 6.7, 23, 0.08)
  p.box(x, 10.4, z, 5.4, 2.6, 5.4, 41, 0.092)
  p.box(x, 11.85, z, 6.36, 0.38, 6.36, 236, 0.092)
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      p.box(x + i * 0.88, 10.4, z + s * 2.73, 0.07, 2.4, 0.06, 239)
      p.box(x + s * 2.73, 10.4, z + i * 0.88, 0.06, 2.4, 0.07, 215)
      p.line([x + i, 9, z + s * 3.2], [x + i, 10, z + s * 3.2], 0.038)
      p.line([x + s * 3.2, 9, z + i], [x + s * 3.2, 10, z + i], 0.038)
    }
    p.line([x - 3.2, 10, z + s * 3.2], [x + 3.2, 10, z + s * 3.2], 0.05)
    p.line([x + s * 3.2, 10, z - 3.2], [x + s * 3.2, 10, z + 3.2], 0.05)
    p.line([x + s * 2, 12, z], [x + s * 2, 14.1 + s, z], 0.043)
  }
  p.box(x, 12.58, z, 2.53, 1, 2.53, 214, 0.061)
  p.line([x, 12.5, z], [x, 17.3, z], 0.064)
  p.line([x - 0.8, 16, z], [x + 0.8, 16, z], 0.054)
}
function windsock(p: Ink, x: number, z: number) {
  p.line([x, 0, z], [x, 7, z], 0.083)
  p.line([x - 0.023, 0.1, z + 0.06], [x - 0.023, 7, z + 0.06], 0.029, 226)
  const sock = new Ink()
  sock.stroke(
    [
      [0.66, 0.46, 0],
      [0, 0, 0],
      [0.66, -0.46, 0],
    ],
    0.021,
  )
  for (let i = 0; i < 6; i++) {
    const point = (k: number, a: number): P => [
      0.66 + k * 0.54,
      Math.sin(a) * (0.47 - k * 0.046) - k * k * 0.028,
      Math.cos(a) * (0.47 - k * 0.046),
    ]
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8,
        b = ((j + 1) * Math.PI) / 8
      sock.quad(point(i, a), point(i, b), point(i + 1, b), point(i + 1, a), i % 2 ? 246 : 19)
      if (j === 4 || j === 12) sock.line(point(i, a), point(i + 1, a), 0.026)
    }
  }
  const m = sock.mesh()
  m.scale.setScalar(1.45)
  m.position.set(x, 7, z)
  return m
}

export function createWorld(scene: T.Scene, plane: T.Mesh, solids: Obstacles) {
  const r = random(412),
    p = new Ink(),
    socks: T.Mesh[] = []
  const sky = surface(4, 512),
    g = sky.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#ccc')
  g.addColorStop(0.47, '#f8f8f8')
  g.addColorStop(1, '#fff')
  sky.fillStyle = g
  sky.fillRect(0, 0, 4, 512)
  const dome = new T.Mesh(
    new T.SphereGeometry(10000, 40, 20),
    new T.MeshBasicMaterial({ map: texture(sky), side: T.BackSide, fog: false }),
  )
  scene.add(dome)
  scene.fog = new T.FogExp2(0xf6f6f6, 0.00041)
  const range = new T.Group()
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    const m = sheet(mountains(j + 1), 7458, 2420, true)
    m.material.fog = false
    m.position.set(9000 * Math.sin(a), 1090, -9000 * Math.cos(a))
    m.rotation.y = -a
    m.renderOrder = -5
    range.add(m)
  }
  scene.add(range)
  const grass = meadow()
  grass.wrapS = grass.wrapT = T.RepeatWrapping
  grass.repeat.set(320, 320)
  const ground = sheet(grass, 18000, 18000)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.12
  scene.add(ground)
  // Fields, hedgerows and a ribbon of water below the routes.
  for (let i = 0; i < 900; i++) {
    const x = r() * 9500 - 3800,
      z = r() * 9500 - 6500,
      w = 60 + r() * 245,
      d = 70 + r() * 160
    if (fields.some((a) => Math.abs(x - a.x) < w + 170 && Math.abs(z - a.z) < d + 600)) continue
    const y = -0.075 + r() * 0.06
    const fieldGrey = Math.round(180 + r() * 71)
    if (towns.some(([u, v]) => x < u + 140 && x + w > u - 140 && z < v + 140 && z + d > v - 140)) continue
    p.quad([x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d], fieldGrey)
    for (let j = 0; j < d; j += 8) p.line([x, y + 0.025, z + j], [x + w, y + 0.025, z + j], 0.65, 177)
    p.line([x, 0, z], [x, 0, z + d], 1.5, 99)
    if (i % 8 === 0) {
      hangar(p, x, z, 14)
      solids.add(x, z, 7, 7, 5.5)
    }
  }
  const river = (z: number, dx = 0): P => [850 + 320 * Math.sin(z * 0.004) + 100 * Math.sin(z * 0.009) + dx, 0.01, z]
  for (let z = -7000; z < 4000; z += 20) {
    p.quad(river(z), river(z + 20), river(z + 20, 85), river(z, 85), 253)
    for (const k of [0, 85]) p.line(river(z, k), river(z + 20, k), 1.6, 75)
    for (let i = 0; i < 4; i++) {
      const [x, , v] = river(z + r() * 19, 25 + r() * 40)
      p.line([x, 0.1, v], [x + 13, 0.1, v], 0.44, 159)
    }
  }
  const trees: P[] = []
  for (const [id, a] of fields.entries()) {
    const { x, z, length, width } = a,
      start = z + length / 2 - 55
    const t = runway(id === 2)
    t.repeat.y = length / (width * 2)
    t.offset.y = 0.5 - t.repeat.y * (0.5 - (start - z) / length)
    const strip = sheet(t, width, length)
    strip.position.set(x, 0, z)
    strip.rotation.x = -Math.PI / 2
    scene.add(strip)
    for (const s of [-1, 1]) {
      const numbers = surface(512, 384)
      numbers.fillStyle = id === 2 ? '#cacaca' : '#bcbcbc'
      numbers.fillRect(0, 0, 512, 384)
      numbers.font = 'bold 290px sans-serif'
      numbers.textAlign = 'center'
      numbers.fillStyle = 'white'
      numbers.fillText(s === 1 ? '36' : '18', 256, 300)
      const m = sheet(texture(numbers), 9, 10)
      m.rotation.x = -Math.PI / 2
      m.rotation.z = s === 1 ? 0 : Math.PI
      m.position.set(x, 0.027, z + s * (length / 2 - 76))
      scene.add(m)
      for (let k = -5; k <= 5; k++) if (k) p.box(x + k * 1.74, 0.02, z + s * (length / 2 - 20), 1, 0.018, 20, 255)
      for (let i = 0; i < length; i += 22) {
        const u = x + s * (width / 2 + 0.41),
          v = z + length / 2 - i
        p.box(u, 0.22, v, 0.15, 0.46, 0.16, 17)
        p.box(u, 0.46, v, 0.24, 0.14, 0.21, 254, 0.03)
      }
      for (let i = 0; i < 1700; i++) {
        const u = x + s * (width / 2 + r() * 23),
          v = z + (r() - 0.5) * length
        for (let j = 0; j < 4; j++) p.line([u, 0, v], [u + r() * 0.65 - 0.3, r() * 0.5, v + 0.17], 0.023, 58, 0)
      }
    }
    if (id < 2) {
      // Apron, cast shadows and the access road between the hangars.
      p.quad(
        [x - 66, -0.02, start + 12],
        [x - width / 2, -0.02, start + 12],
        [x - width / 2, -0.02, start - 147],
        [x - 66, -0.02, start - 147],
        195,
      )
      for (let j = 1; j <= 23; j++) {
        const u = x - width / 2 - j * 2
        p.line([u, 0, start + 12], [u, 0, start - 147], 0.024, 134)
      }
      for (const [u, v, span] of [
        [-44, -12, 23],
        [-23, -57, 5],
        [-45, -124, 20],
      ]) {
        const end = x + u + span * 0.5,
          near = start + v + span * 0.39
        p.quad([end, 0.01, near], [end + 8, 0.01, near - 2], [end + 8, 0.01, near - span], [end, 0.01, near - span], 95)
      }
      solids.add(x - 23, start - 57, 13, 3.4, 3.4)
      for (const [u, v, w] of [
        [-44, -12, 23],
        [-50, -54, 28],
        [-45, -124, 20],
      ])
        solids.add(x + u, start + v, w * 0.49, w * 0.5, w * 0.4)
      tower(p, x - 23, start - 57)
      hangar(p, x - 44, start - 12, 23)
      hangar(p, x - 50, start - 54, 28)
      hangar(p, x - 45, start - 124, 20)
      for (let k = 0; k < (id === 1 ? 8 : 1); k++) {
        const parked = plane.clone()
        parked.position.set(x - (id === 1 ? 30 : 20), 1.45, start - 20 - k * 27)
        parked.rotation.set(0.111, -2.18, 0, 'YXZ')
        const shadow = parked.clone()

        shadow.material = new T.MeshBasicMaterial({ color: 0x777777, side: T.DoubleSide })
        for (const part of shadow.children) (part as T.Mesh).material = shadow.material
        shadow.position.y = 0.07
        shadow.position.x += 0.5
        shadow.rotation.x = 0
        shadow.scale.y = 0.003
        scene.add(shadow)
        scene.add(parked)
      }
      if (id === 1) {
        for (let i = 0; i < 6; i++) hangar(p, x + 49, start - i * 74, 34)
        for (let i = 0; i < 6; i++) solids.add(x + 49, start - i * 74, 16, 17, 13)
        solids.add(x + 32, z - 150, 13, 3.4, 3.4)
        tower(p, x + 32, z - 150)
      }
    }
    socks.push(windsock(p, x + width / 2 + 2, start - 28), windsock(p, x - width / 2 - 6, z - length / 2 + 67))
    for (let i = 0; i < 32; i++) {
      const u = x + width / 2 + 9,
        v = start + 16 - i * 4
      p.box(u, 0.68, v, 0.19, 1.43, 0.17, 49, 0.02)
      for (const y of [0.53, 1.05]) p.box(u, y, v - 2, 0.12, 0.125, 4, 134, 0.03)
    }
    for (let i = 0; i < 1900; i++) {
      const u = (r() > 0.5 ? 1 : -1) * (id === 2 ? 24 + r() * 460 : 64 + r() * 600),
        v = (r() - 0.5) * (length + 730)
      trees.push([x + u, z + v, 8 + r() * 23])
    }
    if (id === 0) for (let i = 0; i < 30; i++) trees.push([28 + r() * 24, start - 28 - r() * 123, 6 + r() * 11])
  }
  const detail = random(121)
  for (let j = 0; j < 290; j++) {
    const x = detail() * 1900 - 1000,
      z = -2200 + detail() * 1600
    if (Math.abs(x) < 55 || Math.abs(river(z)[0] + 42 - x) < 100) continue
    for (let i = 0; i < 9; i++) trees.push([x + detail() * 45, z + detail() * 52, 8 + detail() * 14])
  }

  for (let j = 0; j < 220; j++) {
    const x = r() * 9800 - 3900,
      z = r() * 9800 - 6600
    for (let i = 0; i < 76; i++) {
      const u = x + r() * 310,
        v = z + r() * 270
      if (
        fields.every((a) => Math.abs(a.x - u) > 120 || Math.abs(a.z - v) > a.length / 2 + 300) &&
        Math.abs(river(v)[0] + 40 - u) > 63
      )
        trees.push([u, v, 9 + r() * 26])
    }
  }
  // Leave both runway extensions unobstructed on final.
  for (let i = trees.length - 1; i >= 0; i--) {
    const [x, z] = trees[i]
    if (fields.some((a) => Math.abs(x - a.x) < 23 && Math.abs(z - a.z) < 1180)) trees.splice(i, 1)
  }
  const traffic = villages(scene, p, solids, trees, river)
  scene.add(...socks, p.mesh())
  for (const [x, z, h] of trees) solids.tree(x, z, h)
  const dummy = new T.Object3D()
  for (let i = 0; i < 3; i++) {
    const fir = new T.InstancedMesh(
      new T.PlaneGeometry(0.52, 1),
      // Use the sketch target's MSAA samples for fine branches as they recede.
      new T.MeshBasicMaterial({ map: pine(i + 7), alphaToCoverage: true, side: T.DoubleSide }),
      Math.ceil(trees.length / 3) * 2,
    )
    let index = 0
    for (let j = i; j < trees.length; j += 3) {
      const [x, z, h] = trees[j]
      dummy.position.set(x, h / 2 - 0.24, z)
      dummy.scale.setScalar(h)
      for (let k = 0; k < 2; k++) {
        dummy.rotation.y = (k * Math.PI) / 2 + j * 0.4
        dummy.updateMatrix()
        fir.setMatrixAt(index++, dummy.matrix)
      }
    }
    fir.count = index
    scene.add(fir)
  }
  const clouds = [0, 1, 2, 3, 4].map((i) => cloud(i * 2736 + 32))
  const banks: ReturnType<typeof sheet>[] = []
  const puff = (x: number, y: number, z: number, w: number) => {
    const m = sheet(clouds[banks.length % clouds.length], w, w * 0.5, true)
    m.position.set(x, y, z)
    banks.push(m)
    scene.add(m)
  }
  puff(-441, 226, -448, 452)
  puff(266, 229, -615, 426)
  puff(-22, 65, -880, 240)
  puff(-704, 217, -1310, 405)
  puff(782, 252, -1480, 401)
  for (let j = 0; j < 145; j++) {
    const x = r() * 7800 - 3000,
      z = r() * 7500 - 5500
    if (Math.abs(x) < 1380 && z < 300) continue
    puff(x, 125 + r() * 575, z, 270 + r() * 710)
  }
  puff(1280, 112, -870, 415)
  puff(1680, 139, -1740, 485)
  puff(-1150, 340, -2000, 620)
  puff(290, 390, -2050, 540)
  // A flock gliding across the pass.
  const flock = new Ink()
  for (let i = 0; i < 13; i++) {
    const x = r() * 93,
      y = r() * 22 + Math.sin(x * 0.084) * 9
    for (const s of [-1, 1]) {
      flock.line([x, y, 0], [x + s * 1.66, y + 1, 0], 0.18, 28, 0.34)
      flock.line([x + s * 1.66, y + 1, 0], [x + s * 3.2, y + 0.72, 0], 0.31, 28, 0.01)
    }
  }
  const birds = flock.mesh()
  scene.add(birds)
  return (camera: T.Camera, f: Flight, time: number) => {
    traffic(time)
    dome.position.copy(camera.position)
    range.position.set(camera.position.x, 0, camera.position.z)
    birds.position.set(76 + Math.sin(time * 0.019) * 82, 96, -290 + Math.cos(time * 0.04) * 22)
    for (const sock of socks) sock.rotation.set(0, Math.sin(time * 2) * 0.14, Math.cos(time * 3) * 0.065)
    let fog = 0
    for (const m of banks) {
      const dx = m.position.x - f.x,
        dz = m.position.z - f.z,
        dy = m.position.y - f.height
      const w = (m.geometry as T.PlaneGeometry).parameters.width
      const d = Math.hypot(dx, dz, dy * 2.45) / w
      m.rotation.y = Math.atan2(-dx, -dz)
      m.material.opacity = clamp((d - 0.24) * 5, 0, 1)
      fog = Math.max(fog, clamp((0.42 - d) * 3.55, 0, 1))
    }
    return fog
  }
}

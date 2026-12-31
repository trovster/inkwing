import * as T from 'three'
import { Ink, random, type P } from './ink.ts'
import type { Obstacles } from './obstacles'

type Point = [number, number]
export const towns: Point[] = [
  [206, -905],
  [-365, -1500],
  [338, -2160],
  [1660, -970],
  [1510, -2240],
  [-940, 300],
  [1300, 350],
  [3070, -2410],
  [-725, -2970],
]
export const links: Point[][] = [
  [
    [-2650, -1430],
    [-1300, -1520],
    [-365, -1500],
    [90, -1410],
    [430, -1520],
    [1150, -1540],
    [1450, -1400],
    [1660, -970],
    [1790, -670],
    [2370, -560],
    [2970, -830],
    [3530, -1070],
    [3070, -2410],
  ],
  [
    // Alder perimeter road joins both sides and the south valley road.
    [-214, 660],
    [-107, 474],
    [-51, 400],
    [-22, 397],
    [30, 397],
    [53, 362],
    [37, 273],
    [37, 95],
    [62, -370],
    [206, -905],
    [190, -1440],
    [338, -2160],
    [235, -2490],
    [87, -2650],
    [85, -3290],
  ],
  [
    [-22, 397],
    [-59, 362],
    [-79, 285],
    [-79, 125],
    [-51, 52],
    [-320, -70],
    [-940, 300],
    [-1900, 800],
    [-2650, -1430],
  ],
  [
    [-940, 300],
    [-710, -370],
    [-400, -630],
    [-365, -1500],
    [-570, -2010],
    [-725, -2970],
    [-370, -3460],
    [-78, -3450],
    [-39, -3500],
    [48, -3500],
    [93, -3450],
    [85, -3290],
  ],
  [
    [-400, -630],
    [-125, -715],
    [206, -905],
    [370, -815],
    [1160, -815],
    [1660, -970],
  ],
  [
    [-570, -2010],
    [-330, -2220],
    [338, -2160],
    [655, -2310],
    [1010, -2310],
    [1510, -2240],
    [1780, -2570],
    [2450, -2510],
    [3070, -2410],
    [2970, -830],
  ],
  [
    [1300, 350],
    [1240, -180],
    [1390, -710],
    [1660, -970],
    [1530, -1330],
    [1410, -1800],
    [1510, -2240],
    [1280, -3100],
    [85, -3290],
  ],
  [
    [-940, 300],
    [-214, 660],
    [320, 720],
    [1300, 350],
    [1830, 660],
    [2620, 540],
    [2970, -830],
  ],
]

function cottage(seed: number) {
  const p = new Ink(),
    r = random(seed + 309)
  const w = 6 + r() * 2,
    d = 5 + r() * 2,
    h = seed % 2 ? 5.4 : 8.8,
    roof = 45 + Math.floor(r() * 100)
  p.box(0, h / 2, 0, w * 2, h, d * 2, 244, 0.09)
  for (const s of [-1, 1]) {
    const a: P = [-w - 0.6, h - 0.24, s * (d + 0.6)],
      b: P = [w + 0.6, h - 0.24, s * (d + 0.6)]
    const c: P = [w + 0.6, h + 4, 0],
      e: P = [-w - 0.6, h + 4, 0]
    p.quad(a, b, c, e, roof + (s === 1 ? 0 : 22))
    p.stroke([a, b, c, e, a], 0.14)
    p.tri([s * w, h, -d], [s * w, h, d], [s * w, h + 4, 0], 211)
    for (let j = -w; j < w; j += 1.1) p.line([j, h, s * (d + 0.55)], [j, h + 4.08, 0], 0.04, 28)
    for (let k = 0; k < (seed % 2 ? 1 : 2); k++) {
      const y = 2.6 + k * 3.7
      for (const x of [-4, 0, 4]) {
        const z = s * (d + 0.035)
        p.quad([x - 1, y - 1, z], [x + 1, y - 1, z], [x + 1, y + 1, z], [x - 1, y + 1, z])
        p.line([x, y - 1, z + s * 0.05], [x, y + 1, z + s * 0.05], 0.09, 221)
      }
      for (const z of [-2, 2]) {
        const x = s * (w + 0.04)
        p.quad([x, y - 1, z - 1], [x, y - 1, z + 1], [x, y + 1, z + 1], [x, y + 1, z - 1])
      }
    }
  }
  p.box(3, h + 3, 1, 1.55, 5, 1.66, 199, 0.081)
  p.box(3, h + 5.52, 1, 2, 0.51, 2, 41)
  p.quad([-w, 0.11, d], [w, 0.11, d], [w + 6, 0.11, d - 5], [w + 6, 0.11, -d], 105)
  return { mesh: p.mesh(), w, h: h + 4, d }
}

function church(p: Ink, x: number, z: number, solids: Obstacles) {
  const w = 8,
    h = 14
  p.box(x, h / 2, z, 16, h, 39, 241, 0.16)
  p.box(x, 5.4, z - 6, 31, 11, 12, 226, 0.14)
  solids.add(x, z, 21, 8, 19.5)
  solids.add(x, z - 6, 12, 16, 6)
  for (const s of [-1, 1]) {
    const u = x + s * 9
    const a: P = [u, 13, z + 20],
      b: P = [u, 13, z - 20],
      c: P = [x, 22, z - 20],
      e: P = [x, 22, z + 20]
    p.quad(a, b, c, e, s === 1 ? 58 : 104)
    p.stroke([a, b, c, e, a], 0.2)
    p.tri([x - w, h, z + s * 19.5], [x + w, h, z + s * 19.5], [x, 22, z + s * 19.5], 237)
    for (let i = -19; i < 20; i++) p.line([u, 13.15, z + i], [x, 22.14, z + i], 0.062, 189)
    for (let i = 0; i < 7; i++) {
      const v = z + 16 - i * 5
      p.box(x + s * 8.22, 5, v, 1.21, 10, 1.02, 200, 0.09)
      p.box(x + s * 8.1, 7, v - 2.5, 0.22, 6, 1.85, 23)
      p.tri([x + s * 8.18, 10, v - 3.44], [x + s * 8.18, 10, v - 1.56], [x + s * 8.18, 12, v - 2.5])
    }
  }
  z += 19
  solids.add(x, z, 34, 6.4, 6.4)
  solids.add(x, z, 52, 3.5, 3.5)
  p.box(x, 16, z, 12, 32, 12, 247, 0.22)
  for (const y of [13, 22, 32]) p.box(x, y, z, 13.4, 1, 13.4, 37, 0.17)
  const apex: P = [x, 52, z]
  for (const s of [-1, 1]) {
    p.tri([x - 7, 32, z + s * 7], [x + 7, 32, z + s * 7], apex, 26)
    p.tri([x + s * 7, 32, z - 7], [x + s * 7, 32, z + 7], apex, s === 1 ? 98 : 56)
    for (const j of [-1, 1]) {
      p.line([x + j * 7, 32, z + s * 7], apex, 0.23)
      p.box(x + j * 2, 27, z + s * 6.1, 2.3, 6, 0.4, 13)
      p.box(x + s * 6.1, 27, z + j * 2, 0.4, 6, 2.3, 13)
    }
    const face = (i: number): P => [
      x + Math.sin((i * Math.PI) / 12) * 3.4,
      17.6 + Math.cos((i * Math.PI) / 12) * 3.4,
      z + s * 6.16,
    ]
    for (let i = 0; i < 24; i++) p.tri(face(i), face(i + 1), [x, 17.6, z + s * 6.16])
    p.stroke(
      [
        [x, 20.2, z + s * 6.23],
        [x, 17.6, z + s * 6.23],
        [x + 2, 16.6, z + s * 6.23],
      ],
      0.26,
      255,
    )
  }
  p.line(apex, [x, 57, z], 0.19)
  p.line([x - 2, 55.6, z], [x + 2, 55.6, z], 0.2)
  p.box(x, 4, z + 6.1, 5, 8, 0.4, 19)
  for (let i = 0; i < 21; i++) p.line([x + 6.2, 2 + i * 0.44, z + 5.92], [x + 6.2, 4 + i * 0.44, z + 3], 0.09, 89, 0.01)
}

export function villages(scene: T.Scene, p: Ink, solids: Obstacles, trees: P[], river: (z: number) => P) {
  const r = random(1098)
  // Clear the meadow for the grid of streets, with a church green at the centre.
  for (let i = trees.length - 1; i >= 0; i--) {
    const [x, z] = trees[i]
    if (towns.some(([u, v]) => Math.abs(x - u) < 145 && Math.abs(z - v) < 152)) trees.splice(i, 1)
  }
  const routes: Point[][] = []
  const road = (a: Point, b: Point, wide: boolean) => {
    const [x, z] = a,
      dx = b[0] - x,
      dz = b[1] - z,
      len = Math.hypot(dx, dz)
    const side = wide ? 6.4 : 3.65
    const pt = (t: number, u: number, y = 0.24): P => [x + (dx * t + dz * u) / len, y, z + (dz * t - dx * u) / len]
    p.quad(pt(-2, -side), pt(-2, side), pt(len + 2, side), pt(len + 2, -side), wide ? 152 : 190)
    for (const s of [-1, 1]) {
      p.line(pt(0, side * s, 0.28), pt(len, side * s, 0.28), 0.27, 33)
      p.line(pt(0, (side - 0.55) * s, 0.3), pt(len, (side - 0.55) * s, 0.3), 0.18, 248)
    }
    if (!wide) return
    for (let j = 0; j < len; j += 15) {
      p.line(pt(j, 0, 0.32), pt(j + 7, 0, 0.32), 0.23, 255)
      const [u, , v] = pt(j, 0)
      if (Math.abs(river(v)[0] + 42 - u) < 74) {
        for (const s of [-1, 1]) {
          p.line(pt(j, side * s, 0.4), pt(j, side * s, 2.2), 0.32)
          p.line(pt(j, side * s, 2), pt(j + 15, side * s, 2), 0.22)
        }
      } else if (j % 60 === 0 && Math.abs(u) > 45 && Math.abs(u - 2150) > 50) {
        p.line(pt(j, 9), pt(j, 9, 10), 0.17)
        p.line(pt(j, 7, 9), pt(j, 11, 9), 0.14)
        if (j + 60 < len) p.stroke([pt(j, 9, 9), pt(j + 30, 9, 7.8), pt(j + 60, 9, 9)], 0.063, 33)
      }
    }
    routes.push([a, b])
  }
  for (const path of links) for (let i = 1; i < path.length; i++) road(path[i - 1], path[i], true)
  const clearance = (u: number, v: number) => {
    let min = Infinity
    for (const [[ax, az], [bx, bz]] of routes) {
      const ux = bx - ax,
        uz = bz - az
      const k = Math.max(0, Math.min(1, ((u - ax) * ux + (v - az) * uz) / (ux * ux + uz * uz)))
      const dx = u - ax - k * ux,
        dz = v - az - k * uz
      min = Math.min(min, dx * dx + dz * dz)
    }
    return Math.sqrt(min)
  }
  for (let i = trees.length - 1; i >= 0; i--) {
    const [x, z] = trees[i]
    if (clearance(x, z) < 10) trees.splice(i, 1)
  }
  const houses = Array.from({ length: 7 }, (_, i) => ({ ...cottage(i), placements: [] as T.Matrix4[] }))
  const obj = new T.Object3D()
  for (const [x, z] of towns) {
    for (const k of [-120, -60, 0, 60, 120]) {
      road([x - 123, z + k], [x + 123, z + k], false)
      road([x + k, z - 123], [x + k, z + 123], false)
    }
    // Reserve an entire block away from through roads for the church and its spire.
    let cx = x,
      cz = z,
      best = -1
    for (const dx of [-30, 30, -90, 90])
      for (const dz of [30, -30, 90, -90]) {
        const space = clearance(x + dx, z + dz) - 0.19 * Math.hypot(dx, dz)
        if (space > best) {
          best = space
          cx = x + dx
          cz = z + dz
        }
      }
    church(p, cx, cz - 2, solids)
    for (let a = -4; a < 4; a++)
      for (let b = -4; b < 4; b++) {
        const u = x + a * 30 + 15 + r() * 5 - 2.5,
          v = z + b * 30 + 15 + r() * 5 - 2.5
        if ((Math.abs(u - cx) < 28 && Math.abs(v - cz) < 28) || clearance(u, v) < 16) continue
        if (r() < 0.18) {
          trees.push([u, v, 14 + r() * 5])
          continue
        }
        const house = houses[Math.floor(r() * 7)]
        obj.position.set(u, 0, v)
        obj.rotation.y = r() > 0.5 ? Math.PI / 2 : 0
        obj.updateMatrix()
        house.placements.push(obj.matrix.clone())
        solids.add(u, v, house.h, obj.rotation.y ? house.d : house.w, obj.rotation.y ? house.w : house.d)
      }
  }
  for (const h of houses) {
    const instances = new T.InstancedMesh(h.mesh.geometry, h.mesh.material, h.placements.length)
    h.placements.forEach((matrix, i) => instances.setMatrixAt(i, matrix))
    scene.add(instances)
  }
  const van = new Ink()
  van.box(0, 1.2, 0, 2.7, 1.6, 5.4, 34, 0.075)
  van.box(0, 2.24, 0.36, 2.5, 1.25, 3.5, 222, 0.07)
  van.box(0, 2.21, -1.43, 2.22, 0.89, 0.1, 30)
  const car = van.mesh()
  // Drive through junctions. Carry overshoot to the next segment, choosing
  // another connected road at the end of each link instead of reversing.
  const traffic = routes.map(([start, end], i) => {
    const vehicle = car.clone()
    scene.add(vehicle)
    let a = start,
      b = end,
      travelled = ((i * 0.741) % 1) * Math.hypot(b[0] - a[0], b[1] - a[1])
    return (dt: number) => {
      travelled += dt * (13 + (i % 6))
      let len = Math.hypot(b[0] - a[0], b[1] - a[1])
      while (travelled >= len) {
        travelled -= len
        const same = (u: Point, v: Point) => u[0] === v[0] && u[1] === v[1]
        const outgoing = routes
          .flatMap(([x, y]) => (same(b, x) ? [y] : same(b, y) ? [x] : []))
          .filter((c) => !same(c, a))
        const next = outgoing.length ? outgoing[i % outgoing.length] : a
        a = b
        b = next
        len = Math.hypot(b[0] - a[0], b[1] - a[1])
      }
      const angle = Math.atan2(b[0] - a[0], b[1] - a[1])
      vehicle.rotation.y = angle + Math.PI
      const lane = 3 * Math.min(1, travelled / 15, (len - travelled) / 15)
      vehicle.position.set(
        a[0] + ((b[0] - a[0]) * travelled) / len + lane * Math.cos(angle),
        0,
        a[1] + ((b[1] - a[1]) * travelled) / len - lane * Math.sin(angle),
      )
    }
  })
  let last = 0
  return (time: number) => {
    traffic.forEach((move) => move(time - last))
    last = time
  }
}

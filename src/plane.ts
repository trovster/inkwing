import * as T from 'three'
import type { Flight } from './flight.ts'
import { Ink, random, type P } from './ink.ts'

const tau = Math.PI * 2
export function aircraft() {
  const pen = new Ink(),
    rand = random(36)
  const joints: { part: T.Mesh; axis: T.Vector3; angle: (flight: Flight) => number }[] = []
  // Work in aircraft coordinates during construction, then move each part's
  // local origin to its hinge. Both wing axes point towards starboard.
  function hinge(name: string, ink: Ink, a: P, b: P, angle: (flight: Flight) => number) {
    const part = ink.mesh()
    part.name = name
    part.position.set(...a)
    part.geometry.translate(-a[0], -a[1], -a[2])
    const axis = new T.Vector3(...b).sub(part.position).normalize()
    if (axis.x < 0) axis.negate()
    joints.push({ part, axis, angle })
  }
  const rudder = new Ink()
  // Cross sections run from spinner to rudder. Local forward is -Z.
  type Rib = [number, number, number, number]
  const hull = (ribs: Rib[], glass = false) => {
    const point = ([z, y, w, h]: Rib, i: number): P => [
      Math.sin((i * tau) / 32) * w,
      y + Math.cos((i * tau) / 32) * h,
      z,
    ]
    for (let j = 1; j < ribs.length; j++) {
      const a = ribs[j - 1],
        b = ribs[j]
      for (let i = 0; i < 32; i++) {
        const c = Math.cos(((i + 0.5) * tau) / 32)
        const col = glass
          ? i === 28 || i === 2
            ? 251
            : c > 0.7
              ? 130
              : c > 0.35
                ? 62
                : 17
          : c > 0.2
            ? 253
            : c > -0.15
              ? 226
              : c > -0.4
                ? 140
                : 12
        pen.quad(point(a, i), point(b, i), point(b, i + 1), point(a, i + 1), col)
        if ([8, 24, 11, 21, 0].includes(i)) pen.line(point(a, i), point(b, i), i === 0 ? 0.012 : 0.024)
        if (glass || [1, 3, 6, 9, 11].includes(j)) pen.line(point(b, i), point(b, i + 1), glass ? 0.031 : 0.012)
      }
    }
  }
  hull([
    [-4.6, 0, 0, 0],
    [-4, 0, 0.48, 0.48],
    [-3.9, 0, 0.49, 0.49],
    [-3.84, 0, 0.55, 0.56],
    [-3, 0, 0.6, 0.62],
    [-1.7, 0, 0.64, 0.68],
    [-0.9, 0, 0.64, 0.7],
    [0, 0, 0.6, 0.67],
    [0.7, 0.02, 0.56, 0.62],
    [1.5, 0.035, 0.47, 0.53],
    [3.45, 0.08, 0.23, 0.31],
    [4.25, 0.11, 0.15, 0.22],
    [4.7, 0.14, 0, 0],
  ])
  hull(
    [
      [-1.35, 0.43, 0.41, 0.14],
      [-0.92, 0.46, 0.475, 0.57],
      [-0.62, 0.46, 0.48, 0.68],
      [0.15, 0.46, 0.46, 0.66],
      [0.56, 0.43, 0.4, 0.51],
      [1.14, 0.4, 0.21, 0.19],
    ],
    true,
  )
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) pen.box(s * 0.609, 0.12, -3.35 + i * 0.19, 0.095, 0.14, 0.116, 18)
    pen.stroke(
      [
        [s * 0.49, 0.54, -1.18],
        [s * 0.49, 0.55, 0.25],
        [s * 0.32, 0.53, 1.22],
      ],
      0.032,
    )
    pen.line([s * 0.48, 0.24, 0.92], [s * 0.227, 0.178, 3.55], 0.019)
    pen.line([s * 0.53, 0.19, 1.05], [s * 0.179, 0.18, 4.04], 0.01, 15, 0)
    for (let i = 0; i < 10; i++)
      pen.line([s * 0.451, 0.23, 1.43 + i * 0.052], [s * 0.37, 0.355, 1.57 + i * 0.05], 0.009, 56, 0)
    // Tapered elliptical airfoil with a rolled leading edge and raised tips.
    for (const tail of [false, true]) {
      const wing = (t: number, f: number, layer = 0): P => {
        const chord = Math.sqrt(1 - t * t) * (tail ? 1.53 : 2.84) * (1 - t * 0.14)
        return [
          s * t * (tail ? 2.25 : 6.45),
          (tail ? 0.17 : -0.21 + 0.59 * t) + chord * 0.19 * f * (1 - f) + layer,
          (tail ? 3.83 : -0.73 + t * 0.32) + (f - 0.5) * chord,
        ]
      }
      const root = tail ? 0.135 : 0.112,
        tip = tail ? 0.885 : 0.91
      const breaks = tail ? [root, tip] : [root, 0.45, tip]
      const side = s < 0 ? 'left' : 'right'
      const parts = breaks.slice(1).map((end, i) => {
        const start = breaks[i],
          ink = new Ink()
        const a = wing(start, 0.68),
          b = wing(end, 0.68)
        const at = (t: number): P => {
          const k = (t - start) / (end - start)
          return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
        }
        return { start, end, at, ink, a, b }
      })
      const slices = [
        ...new Set([...breaks, ...Array.from({ length: 43 }, (_, i) => Math.sin((i * Math.PI) / 84))]),
      ].sort((a, b) => a - b)
      for (let i = 1; i < slices.length; i++) {
        const a = slices[i - 1],
          b = slices[i],
          panel = parts.find((q) => a >= q.start && b <= q.end)
        const axis = (t: number) => (panel ? panel.at(t) : wing(t, 0.68))
        const top = (t: number, f: number): P => {
          const pt = wing(t, f),
            fixed = wing(t, 0.68),
            hinge = axis(t)
          // Blend the curved aerofoil into a straight spar.
          const weight = Math.min(f / 0.68, (1 - f) / 0.32)
          pt[1] += (hinge[1] - fixed[1]) * weight
          pt[2] += (hinge[2] - fixed[2]) * weight
          return pt
        }
        const lower = (t: number, f: number): P => {
          const point = top(t, f)
          point[1] -= 0.006 + Math.sin(f * Math.PI) * Math.sqrt(1 - t * t) * (tail ? 0.09 : 0.18)
          return point
        }
        const steps = [0, 0.12, 0.25, 0.45, 0.56, 0.68, 0.83, 1]
        for (let j = 1; j < steps.length; j++) {
          const lo = steps[j - 1],
            hi = steps[j],
            part = panel && lo >= 0.68 ? panel.ink : pen
          part.quad(top(a, lo), top(b, lo), top(b, hi), top(a, hi), hi === 1 ? 232 : 251)
          part.quad(lower(a, lo), lower(b, lo), lower(b, hi), lower(a, hi), 18)
          if (panel && lo >= 0.68)
            for (const t of [a, b])
              if (t === panel.start || t === panel.end) {
                part.quad(top(t, lo), top(t, hi), lower(t, hi), lower(t, lo), 25)
                part.line(top(t, lo), top(t, hi), 0.019)
              }
        }
        const aft = panel?.ink ?? pen
        pen.line(top(a, 0), top(b, 0), 0.022 + rand() * 0.013)
        pen.line(top(a, 0.25), top(b, 0.25), 0.011)
        if (panel) {
          for (const part of [pen, aft]) part.quad(axis(a), axis(b), lower(b, 0.68), lower(a, 0.68), 23)
          pen.line(axis(a), axis(b), 0.019 + rand() * 0.009)
          aft.line(top(a, 0.72), top(b, 0.72), 0.008, 61)
          if (i % 5 === 0) aft.line(top(a, 0.71), top(a, 0.82), 0.016, 23, 0.003)
        }
        aft.line(top(a, 1), top(b, 1), 0.031 + rand() * 0.008)
        for (let j = 0; j < 3; j++) {
          const t = a + rand() * (b - a)
          aft.line(top(t, 0.963 + rand() * 0.055), top(b, 1.012 + rand() * 0.028), 0.011, 32, 0)
        }
      }
      for (const [i, q] of parts.entries()) {
        if (tail) hinge(side + ' elevator', q.ink, q.a, q.b, (f) => -f.elevator * 0.46)
        else if (i === 0) hinge(side + ' flap', q.ink, q.a, q.b, (f) => (f.flaps * Math.PI) / 180)
        else hinge(side + ' aileron', q.ink, q.a, q.b, (f) => -s * f.aileron * (s * f.aileron > 0 ? 0.47 : 0.33))
      }
      if (tail) continue
      for (const t of [0.13, 0.245, 0.304, 0.44, 0.91]) {
        for (let j = 0; j < 6; j++)
          pen.line(wing(t, 0.05 + j * 0.1, 0.013), wing(t, 0.15 + j * 0.1, 0.013), t === 0.91 ? 0.022 : 0.012)
        pen.line(wing(t, 0.29, 0.02), wing(t + 0.004, 0.29, 0.02), 0.04)
      }
      for (let i = 0; i < 19; i++) {
        const t = 0.106 + rand() * 0.085
        pen.line(wing(t, 0.19, 0.02), wing(t - 0.036, 0.195 + rand() * 0.4, 0.02), 0.015, 21, 0)
      }
      for (let j = 0; j < 32; j++) {
        const t = 0.11 + rand() * 0.74,
          f = rand() * 0.37 + 0.26
        pen.line(wing(t, f, 0.013), wing(t + 0.02 + rand() * 0.055, f + 0.003, 0.013), 0.007, 94, 0)
      }
      // Ink roundels and tiny inspection marks.
      const [x, y, z] = wing(0.698, 0.405)
      for (const [r, l] of [
        [0.47, 13],
        [0.34, 253],
        [0.194, 13],
      ]) {
        const p = (a: number): P => [
          x + r * Math.cos(a),
          y + 0.02 + (1 - r) * 0.046 + r * Math.cos(a) * s * 0.084,
          z + r * Math.sin(a),
        ]
        for (let i = 0; i < 40; i++)
          pen.tri(p((i * tau) / 40), p(((i + 1) * tau) / 40), [x, y + 0.02 + (1 - r) * 0.046, z], l)
      }
      pen.line(wing(0.94, 0.43, 0.03), wing(0.98, 0.54, 0.03), 0.033, 14, 0.001)
    }
    // Main gear and black tyres with silver hubs.
    pen.line([s * 1.98, -0.13, -0.82], [s * 1.48, -1.19, -0.88], 0.091)
    pen.line([s * 1.98, -0.13, -0.82], [s * 1.49, -1.2, -0.79], 0.033, 221)
    pen.line([s * 1.32, -0.14, -1.4], [s * 1.48, -1.09, -0.83], 0.04)
    for (const [x, y, z, r] of [
      [1.46, -1.19, -0.88, 0.37],
      [0, -0.81, 3.97, 0.19],
    ]) {
      const wheel = (i: number, dx: number, k = 1): P => [
        s * (x + dx * r),
        y + r * k * Math.cos((i * tau) / 24),
        z + r * k * Math.sin((i * tau) / 24),
      ]
      for (let i = 0; i < 24; i++) {
        pen.quad(wheel(i, -0.33), wheel(i, 0.33), wheel(i + 1, 0.33), wheel(i + 1, -0.33), i === 4 ? 130 : 9)
        for (const d of [-0.33, 0.33]) {
          pen.tri(wheel(i, d), wheel(i + 1, d), wheel(i, d, 0))
          pen.tri(wheel(i, d * 1.02, 0.46), wheel(i + 1, d * 1.02, 0.46), wheel(i, d * 1.02, 0), 191)
        }
      }
    }
    const fixed: P[] = [
      [0, 0.18, 2.92],
      [0, 0.72, 3.48],
      [0, 1.45, 3.78],
      [0, 1.67, 3.98],
      [0, 1.74, 4.16],
      [0, 0.18, 4.16],
    ]
    const moving: P[] = [
      [0, 1.74, 4.16],
      [0, 1.74, 4.25],
      [0, 1.69, 4.45],
      [0, 1.49, 4.6],
      [0, 0.66, 4.76],
      [0, 0.27, 4.68],
      [0, 0.27, 4.16],
    ]
    for (const [outline, part] of [
      [fixed, pen],
      [moving, rudder],
    ] as const) {
      const edge = outline.map(([, y, z]): P => [s * 0.054, y, z])
      for (let j = 0; j < edge.length; j++) {
        const k = (j + 1) % edge.length
        part.quad(outline[j], outline[k], edge[k], edge[j], j > 2 ? 22 : 235)
        part.tri(edge[j], edge[k], [s * 0.054, 0.87, part === pen ? 3.88 : 4.39], 249)
        part.line(edge[j], edge[k], 0.022)
      }
    }
    for (let j = 0; j < 10; j++)
      rudder.line([s * 0.061, 0.5 + j * 0.091, 4.19], [s * 0.061, 0.57 + j * 0.091, 4.27], 0.009, 69, 0.001)
  }
  hinge('rudder', rudder, [0, 0.27, 4.16], [0, 1.74, 4.16], (f) => f.rudder * 0.58)
  for (const s of [-1, 1])
    for (let j = 0; j < 48; j++) {
      const t = rand(),
        z = 1.51 + t * 1.88,
        w = 0.465 - t * 0.232
      pen.line([s * w * 0.91, 0.226, z], [s * w * 0.77, 0.332 - t * 0.08, z + 0.095], 0.013, 26, 0)
      pen.line([s * (w + 0.02), 0.08, z], [s * (w - 0.04), 0.105, z + rand() * 0.43], 0.012, 16, 0)
    }
  pen.line([0, 0, 3.8], [0, -0.81, 3.98], 0.044)
  pen.line([0, 0.6, 0.91], [0, 1.44, 1.05], 0.027)
  pen.line([0, 1.42, 1.05], [0, 1.72, 4.2], 0.009)
  const blades = new Ink()
  for (let i = 0; i < 3; i++) {
    const p = (x: number, y: number): P => [
      x * Math.cos((i * tau) / 3) + y * Math.sin((i * tau) / 3),
      y * Math.cos((i * tau) / 3) - x * Math.sin((i * tau) / 3),
      -3.96,
    ]
    blades.quad(p(-0.05, 0.28), p(0.06, 0.28), p(0.117, 1.25), p(-0.126, 1.35))
    blades.tri(p(0.117, 1.25), p(-0.126, 1.35), p(0, 1.56))
    blades.line(p(0.059, 0.4), p(0.08, 1.36), 0.025, 250)
  }
  const body = pen.mesh(),
    prop = blades.mesh()
  body.add(prop, ...joints.map((j) => j.part))
  const animate = (flight: Flight) => {
    for (const { part, axis, angle } of joints) part.quaternion.setFromAxisAngle(axis, angle(flight))
  }
  return { body, prop, animate }
}

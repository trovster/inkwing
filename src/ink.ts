import * as T from 'three'

export type P = [number, number, number]
export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function surface(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')!
}
export function texture(ctx: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function sheet(t: T.Texture, w: number, h: number, transparent = false) {
  return new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, transparent, depthWrite: !transparent }),
  )
}
const paint = new Map<number, number>()
const grey = (n: number) => {
  if (!paint.has(n)) paint.set(n, new T.Color(n * 0x010101).r)
  return paint.get(n)!
}
// Collect the solid faces and pen strokes into one draw call per model.
export class Ink {
  vertices: number[] = []
  colors: number[] = []
  tri(a: P, b: P, c: P, col = 14) {
    this.vertices.push(...a, ...b, ...c)
    const l = grey(col)
    for (let i = 0; i < 9; i++) this.colors.push(l)
  }
  quad(a: P, b: P, c: P, d: P, col = 14) {
    this.tri(a, b, c, col)
    this.tri(a, c, d, col)
  }
  line(a: P, b: P, r = 0.016, col = 12, end = r) {
    const u = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const v = new T.Vector3(0, Math.abs(u.y) > 0.9 ? 0 : 1, Math.abs(u.y) > 0.9 ? 1 : 0).cross(u).normalize()
    const w = u.clone().cross(v)
    const edge = (p: P, s: number, v: T.Vector3): P => [p[0] + s * v.x, p[1] + s * v.y, p[2] + s * v.z]
    for (const axis of [v, w])
      this.quad(edge(a, r, axis), edge(b, end, axis), edge(b, -end, axis), edge(a, -r, axis), col)
  }
  stroke(points: P[], r = 0.016, col = 12) {
    for (let i = 1; i < points.length; i++) this.line(points[i - 1], points[i], r, col)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, col = 244, r = 0) {
    const p = (a: number, b: number, c: number): P => [x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2]
    for (const i of [-1, 1]) {
      const face = [p(-1, -1, i), p(1, -1, i), p(1, 1, i), p(-1, 1, i)] as [P, P, P, P]
      this.quad(...face, col)
      this.quad(p(i, -1, -1), p(i, 1, -1), p(i, 1, 1), p(i, -1, 1), Math.floor(col * 0.75))
      this.quad(p(-1, i, -1), p(-1, i, 1), p(1, i, 1), p(1, i, -1), i > 0 ? col : 12)
      if (r) {
        this.stroke([...face, face[0]], r)
        for (const j of [-1, 1]) this.line(p(i, j, -1), p(i, j, 1), r)
      }
    }
  }
  mesh() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  }
}

import type { Flight } from './flight.ts'

type Obstacle = { x: number; z: number; height: number; rx: number; rz: number; tree: boolean }
const cell = (x: number, z: number) => Math.floor(x / 64) * 1024 + Math.floor(z / 64)

// Put each obstacle in every grid square that a plane within a wingspan can occupy.
// Testing model-space contact points also catches the low wing in a bank.
export class Obstacles {
  private cells = new Map<number, Obstacle[]>()
  add(x: number, z: number, height: number, rx: number, rz: number, tree = false) {
    const item = { x, z, height, rx, rz, tree }
    for (let a = Math.floor((x - rx - 8) / 64); a <= Math.floor((x + rx + 8) / 64); a++) {
      for (let b = Math.floor((z - rz - 8) / 64); b <= Math.floor((z + rz + 8) / 64); b++) {
        const id = a * 1024 + b
        if (!this.cells.has(id)) this.cells.set(id, [])
        this.cells.get(id)!.push(item)
      }
    }
  }
  tree(x: number, z: number, height: number) {
    this.add(x, z, height, 0.24 * height, 0.24 * height, true)
  }
  contact(f: Flight) {
    if (f.height > 60) return
    const near = this.cells.get(cell(f.x, f.z))
    if (!near) return
    const cos = Math.cos(f.heading),
      sin = Math.sin(f.heading)
    const bank = Math.sin(f.bank),
      pitch = Math.sin(f.pitch)
    for (const obj of near) {
      const dx = obj.x - f.x,
        dz = obj.z - f.z
      if (Math.abs(dx) > obj.rx + 7 || Math.abs(dz) > obj.rz + 7 || obj.height < f.height - 5) continue
      function hit(offset: number, forward: number, y: number, r: number) {
        const height = f.height + 1.56 + y - offset * bank + forward * pitch
        if (height > obj.height + r) return false
        const u = offset * Math.cos(f.bank),
          v = forward * Math.cos(f.pitch)
        const x = dx - u * cos - v * sin,
          z = dz - u * sin + v * cos
        if (!obj.tree) return Math.abs(x) < obj.rx + r && Math.abs(z) < obj.rz + r
        // The trunk stays solid below the tapering crown.
        const radius = height < obj.height * 0.1 ? 0.42 : Math.max(0.3, obj.rx * (1 - height / obj.height))
        return x * x + z * z < (radius + r) ** 2
      }
      for (let i = -6; i <= 6; i++) {
        if (hit(i, 0.5, -0.2 + 0.09 * Math.abs(i), 0.68) || (Math.abs(i) <= 4 && hit(0, i, 0, 0.75)))
          return obj.tree
            ? 'Tree strike. Keep both wings clear of the canopy.'
            : 'Building strike. Climb above the rooftops.'
      }
    }
  }
}

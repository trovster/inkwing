import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Scene } from 'three'
import { createWorld } from '../src/world.ts'
import { Flight, fields, clamp } from '../src/flight.ts'
import { Obstacles } from '../src/obstacles.ts'

// Use the actual generated obstacles without rasterising textures in Node.
const empty = () => {}
const context = new Proxy(
  { createLinearGradient: () => ({ addColorStop: empty }) },
  { get: (o, key) => o[key] ?? empty },
)
globalThis.document = { createElement: () => ({ getContext: () => context }) }
const obstacles = new Obstacles()
createWorld(new Scene(), new Mesh(), obstacles)
delete globalThis.document

test('the three runway centre lines are clear in both directions', () => {
  const f = new Flight()
  for (const field of fields) {
    f.x = field.x
    for (let z = -900; z < 900; z += 2) {
      f.z = field.z + z
      assert.equal(obstacles.contact(f), undefined, field.name + ' ' + z)
    }
  }
})
test('all six approaches clear the generated towns and trees', () => {
  for (let a = 0; a < fields.length; a++)
    for (let b = 0; b < fields.length; b++) {
      if (a === b) continue
      const f = new Flight()
      Object.assign(f, { home: a, target: b, obstacles })
      f.reset()
      for (let i = 0; i < 8500 && f.phase !== 'crash' && f.phase !== 'parked'; i++) {
        if (f.canAssist && !f.approach) f.toggleLanding()
        f.tick(1 / 60, { power: i < 570 ? 1 : 0, pitch: 0, turn: clamp(f.offset * 3, -1, 1) })
      }
      assert.equal(f.phase, 'parked', fields[a].name + ' to ' + fields[b].name + ' ' + f.reason)
      assert.equal(f.home, b)
    }
})

import { links } from '../src/towns.ts'
test('through roads form a connected network with no dead ends or runway crossings', () => {
  const edges = new Map()
  for (const path of links)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      for (const [u, v] of [
        [a, b],
        [b, a],
      ]) {
        if (!edges.has(String(u))) edges.set(String(u), new Set())
        edges.get(String(u)).add(String(v))
      }
      const count = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 5)
      for (let k = 0; k < count; k++) {
        const x = a[0] + (k / count) * (b[0] - a[0]),
          z = a[1] + (k / count) * (b[1] - a[1])
        for (const field of fields)
          assert.ok(Math.abs(field.x - x) > field.width / 2 + 7 || Math.abs(field.z - z) > field.length / 2 + 7)
      }
    }
  const seen = new Set([String(links[0][0])])
  for (const key of seen) {
    assert.ok(edges.get(key).size > 1, 'Dead end at ' + key)
    for (const dest of edges.get(key)) seen.add(dest)
  }
  assert.equal(seen.size, edges.size)
})

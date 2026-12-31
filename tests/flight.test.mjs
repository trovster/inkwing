import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, fields, clamp } from '../src/flight.ts'

function fly(f, seconds, control = {}) {
  for (let i = 0; i < seconds * 60; i++) f.tick(1 / 60, { turn: 0, pitch: 0, power: 0, ...control })
}

test('throttle rotates the plane, then release levels it above the runway', () => {
  const f = new Flight()
  fly(f, 3.5, { power: 1 })
  assert.equal(f.phase, 'climb')
  fly(f, 8)
  assert.equal(f.phase, 'flight')
  assert.ok(f.height > 48 && f.height < 60)
  assert.ok(Math.abs(f.pitch) < 0.001)
  assert.ok(f.distance < 3000)
})

for (const [i, from] of fields.entries())
  for (const [j, to] of fields.entries()) {
    if (i === j) continue
    test(from.name + ' to ' + to.name + ' via the compass', () => {
      const f = new Flight()
      f.home = i
      f.target = j
      f.reset()
      fly(f, 8, { power: 1 })
      for (let k = 0; k < 6000 && !f.canAssist; k++) {
        fly(f, 1 / 60, { turn: clamp(3 * f.offset, -1, 1) })
      }
      assert.ok(f.canAssist)
      f.toggleLanding()
      fly(f, 90)
      assert.equal(f.phase, 'parked', f.reason)
      assert.equal(f.home, j)
      assert.ok(f.visited.has(j))
      assert.ok(Number.isFinite(f.distance))
      assert.equal(f.speed, 0)
      assert.notEqual(f.target, j)
      fly(f, 4, { power: 1 })
      assert.equal(f.phase, 'climb')
    })
  }
test('a second tap releases the approach', () => {
  const f = new Flight()
  fly(f, 8, { power: 1 })
  fly(f, 32)
  assert.ok(f.canAssist)
  f.toggleLanding()
  assert.ok(f.approach)
  f.toggleLanding()
  assert.equal(f.approach, false)
})
test('manual descent, touchdown, unsafe speed and missed runway', () => {
  for (const [x, speed, phase] of [
    [0, 36, 'parked'],
    [0, 66, 'crash'],
    [50, 32, 'crash'],
  ]) {
    const f = new Flight()
    Object.assign(f, { phase: 'flight', height: 8, speed, x, z: -2900 })
    fly(f, 10, { pitch: -1 })
    assert.equal(f.phase, phase)
    f.reset()
    assert.equal(f.phase, 'ready')
  }
})

import { Obstacles } from '../src/obstacles.ts'

test('a stall drops the nose, loses height and recovers with power', () => {
  const f = new Flight()
  Object.assign(f, { phase: 'flight', height: 130, speed: 30 })
  fly(f, 1.2, { power: -1 })
  assert.equal(f.stalled, true)
  assert.ok(f.pitch < 0 && f.height < 130)
  fly(f, 2, { pitch: -1, power: 1 })
  assert.equal(f.stalled, false)
  assert.ok(f.speed > 27)
})
test('sustained climb bleeds speed, and bank raises the stall speed', () => {
  const f = new Flight()
  Object.assign(f, { phase: 'flight', height: 90, speed: 37 })
  fly(f, 4, { pitch: 1 })
  assert.ok(f.stalled)
  f.reset()
  Object.assign(f, { phase: 'flight', height: 100, speed: 26 })
  fly(f, 0.5, { turn: 1 })
  assert.ok(f.stalled)
})
test('an unrecovered low stall is fatal even above a runway', () => {
  const f = new Flight()
  Object.assign(f, { phase: 'flight', height: 9, speed: 19 })
  fly(f, 2, { power: -1 })
  assert.equal(f.phase, 'crash')
  assert.match(f.reason, /Stalled/)
  f.reset()
  assert.equal(f.stalled, false)
})

test('tree crown collides with a wingtip, but flying over it is safe', () => {
  for (const [x, h, phase] of [
    [0, 9, 'crash'],
    [7, 8, 'crash'],
    [4, 35, 'flight'],
  ]) {
    const f = new Flight()
    Object.assign(f, { phase: 'flight', speed: 44, height: h, obstacles: new Obstacles() })
    f.obstacles.tree(x, f.z - 19, 26)
    fly(f, 1)
    assert.equal(f.phase, phase)
    if (phase === 'crash') assert.match(f.reason, /Tree/)
  }
})
test('the low wing in a bank can hit a treetop below the fuselage', () => {
  const f = new Flight()
  Object.assign(f, { phase: 'flight', speed: 45, height: 23, bank: 0.9, obstacles: new Obstacles() })
  f.obstacles.tree(3.8, f.z - 1, 22)
  fly(f, 0.025, { turn: 1 })
  assert.equal(f.phase, 'crash')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { aircraft } from '../src/plane.ts'
import { Flight } from '../src/flight.ts'

function fly(input, seconds = 1.5, flight = new Flight()) {
  if (flight.phase === 'ready') Object.assign(flight, { phase: 'flight', height: 210, speed: 52 })
  for (let i = 0; i < seconds * 60; i++) flight.tick(1 / 60, { turn: 0, yaw: 0, pitch: 0, power: 0, ...input })
  return flight
}

test('rudder, roll and elevator combine without forcing a full bank for small corrections', () => {
  const rudder = fly({ yaw: 1 }),
    roll = fly({ turn: 1 }),
    pull = fly({ turn: 1, pitch: 1 })
  assert.ok(rudder.heading > 0 && rudder.heading < roll.heading)
  assert.ok(rudder.bank < 0.13 && roll.bank > 0.9)
  assert.ok(pull.heading > roll.heading && pull.height > roll.height)
  assert.ok(fly({ turn: 1, yaw: 1 }).heading > roll.heading)
  assert.ok(fly({ yaw: -1 }).heading < 0)
  assert.equal(fly({ pitch: 1 }).heading, 0)
  fly({}, 2, rudder)
  assert.ok(Math.abs(rudder.rudder) < 0.001 && Math.abs(rudder.slip) < 0.001)
})

test('flaps change lift and drag progressively and retract after the third press', () => {
  const f = new Flight()
  f.cycleFlaps()
  fly({}, 0.25, f)
  assert.ok(f.flaps > 0 && f.flaps < 15)
  fly({}, 1, f)
  assert.equal(f.flaps, 15)
  f.cycleFlaps()
  fly({}, 1, f)
  assert.equal(f.flaps, 30)
  assert.ok(f.speed < fly({}).speed && f.stallSpeed < 22)
  f.cycleFlaps()
  fly({}, 2, f)
  assert.equal(f.flaps, 0)
})

test('automatic flaps extend for takeoff and retract in cruise', () => {
  const f = new Flight()
  for (let i = 0; i < 600; i++) {
    f.tick(1 / 60, { power: i < 180 ? 1 : 0, turn: 0, pitch: 0 })
    if (i === 170) assert.equal(f.flaps, 15)
  }
  assert.equal(f.phase, 'flight')
  assert.equal(f.flaps, 0)
})

test('the seven hinged surfaces move in the commanded directions while parked', () => {
  const { body, animate } = aircraft(),
    f = new Flight()
  f.cycleFlaps()
  for (let i = 0; i < 60; i++) f.tick(1 / 60, { turn: 1, yaw: 1, pitch: 1, power: 0 })
  animate(f)
  const aft = (name) => new Vector3(0, 0, 1).applyQuaternion(body.getObjectByName(name).quaternion)
  assert.ok(aft('right aileron').y > 0 && aft('left aileron').y < 0)
  assert.ok(aft('rudder').x > 0)
  for (const side of ['left', 'right']) {
    assert.ok(aft(side + ' elevator').y > 0)
    assert.ok(aft(side + ' flap').y < 0)
  }
  assert.equal(f.heading, 0)
  assert.equal(f.phase, 'ready')
  f.reset()
  animate(f)
  for (const mesh of body.children) assert.equal(mesh.quaternion.w, 1)
})

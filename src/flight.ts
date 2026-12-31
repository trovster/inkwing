import type { Obstacles } from './obstacles.ts'
export const fields = [
  { name: 'Alder Field', x: 0, z: 0, length: 640, width: 25 },
  { name: 'Highvale Airport', x: 0, z: -3000, length: 820, width: 36 },
  { name: 'Pine Hollow', x: 2150, z: -1590, length: 560, width: 28 },
]
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export const bearing = (x: number, z: number) => Math.atan2(x, -z)
export type Input = { turn: number; yaw?: number; pitch: number; power: number }
export type Phase = 'ready' | 'roll' | 'climb' | 'flight' | 'landing' | 'parked' | 'crash'

export class Flight {
  x = 0
  z = 0
  height = 0
  speed = 0
  heading = 0
  bank = 0
  pitch = 0
  aileron = 0
  elevator = 0
  rudder = 0
  slip = 0
  flaps = 0
  flapTarget = 0
  private manualFlaps = false
  cycleFlaps() {
    if (this.approach || this.phase === 'landing') return
    this.manualFlaps = true
    this.flapTarget = (this.flapTarget + 15) % 45
  }
  stalled = false
  private buffet = 0
  obstacles?: Obstacles
  get stallSpeed() {
    return (22 - (4 * this.flaps) / 30) / Math.sqrt(Math.cos(this.bank))
  }
  phase: Phase = 'ready'
  home = 0
  target = 1
  reason = ''
  visited = new Set([0])
  approach = false

  constructor() {
    this.reset()
  }
  reset() {
    if (this.target === this.home) this.target = (this.home + 1) % fields.length
    const home = fields[this.home]
    this.heading = fields[this.target].z > home.z ? Math.PI : 0
    this.x = home.x
    this.z = home.z + (home.length / 2 - 55) * Math.cos(this.heading)
    this.bank = this.pitch = this.speed = this.height = 0
    this.aileron = this.elevator = this.rudder = this.slip = this.flaps = this.flapTarget = 0
    this.manualFlaps = false
    this.stalled = false
    this.buffet = 0
    this.phase = 'ready'
    this.approach = false
    this.reason = ''
  }
  get distance() {
    return Math.hypot(fields[this.target].x - this.x, fields[this.target].z - this.z)
  }
  get offset() {
    const f = fields[this.target]
    return wrap(bearing(f.x - this.x, f.z - this.z) - this.heading)
  }
  cycle(delta: number) {
    if (this.phase === 'landing' || this.approach) return
    do {
      this.target = (this.target + delta + fields.length) % fields.length
    } while (this.target === this.home && this.phase !== 'flight')
    if (this.phase === 'ready') this.reset()
  }
  // A wide base leg gives the pilot room to join the final from across the valley.
  get canAssist() {
    const f = fields[this.target],
      dz = Math.abs(f.z - this.z),
      dx = Math.abs(f.x - this.x)
    return (
      !this.stalled &&
      this.phase === 'flight' &&
      this.distance < 1450 &&
      Math.abs(this.offset) < 1.28 &&
      (dz > 420 || dx > 570 || (dx < f.width * 0.33 && dz > 175 && Math.abs(this.offset) < 0.18)) &&
      this.height < Math.min(460, (this.distance - 120) * 0.45)
    )
  }
  private direction = 1
  private intercept = false
  toggleLanding() {
    if (this.approach) {
      this.approach = false
      return
    }
    if (!this.canAssist) return
    const f = fields[this.target]
    this.approach = true
    this.manualFlaps = false
    this.direction = Math.sign(f.z - this.z) || 1
    this.intercept = Math.abs(f.x - this.x) > 250 || (Math.abs(f.z - this.z) < 420 && Math.abs(f.x - this.x) > 10)
    this.glideHeight = clamp(this.height, 55, 185)
  }
  private glideHeight = 0
  crash(reason: string) {
    this.reason = reason
    this.phase = 'crash'
  }
  tick(dt: number, input: Input) {
    if (this.phase === 'crash' || dt <= 0) return
    const follow = (a: number, b: number, rate: number) => a + (b - a) * (1 - Math.exp(-dt * rate))
    const oldBank = this.bank,
      oldPitch = this.pitch
    const onGround = this.phase === 'ready' || this.phase === 'parked'
    const yaw = input.yaw ?? 0
    if (onGround) {
      // Preflight control check: surfaces can move without rotating the airframe.
      this.aileron = follow(this.aileron, input.turn, 10)
      this.elevator = follow(this.elevator, input.pitch, 10)
      this.rudder = follow(this.rudder, yaw, 10)
    }
    if (this.approach) this.flapTarget = this.intercept || this.speed > 49 ? 0 : this.speed > 36 ? 15 : 30
    else if (!this.manualFlaps && this.phase !== 'landing' && !onGround)
      this.flapTarget = this.phase === 'roll' || (this.phase === 'climb' && this.height < 22) ? 15 : 0
    this.flaps += clamp(this.flapTarget - this.flaps, -dt * 22, dt * 22)
    if (this.phase === 'parked') {
      if (input.power <= 0) return
      const selected = this.manualFlaps ? this.flapTarget : null
      this.reset()
      if (selected !== null) {
        this.manualFlaps = true
        this.flapTarget = selected
      }
    }
    if (this.phase === 'ready') {
      if (input.power <= 0) return
      this.phase = 'roll'
    }
    const f = fields[this.target]
    const pilot = this.phase !== 'landing' && !this.approach
    this.rudder = follow(this.rudder, pilot ? yaw : 0, 9)
    this.slip = follow(this.slip, pilot && this.phase === 'flight' ? this.rudder * 0.14 : 0, 5)
    if (this.phase === 'roll') {
      this.speed = Math.max(0, this.speed + dt * (input.power > 0 ? 10 : -13))
      if (!this.speed) this.reset()
      if (this.speed >= 30 - this.flaps * 0.09) this.phase = 'climb'
    } else if (this.phase === 'landing') {
      this.speed = Math.max(0, this.speed - dt * 11)
      this.pitch = follow(this.pitch, 0, 5)
      if (!this.speed) {
        this.phase = 'parked'
        this.cycle(1)
      }
    } else if (this.phase === 'climb') {
      this.speed += dt * 4
      this.pitch = follow(this.pitch, 0.265, 3)
      if (this.height > 48) this.phase = 'flight'
    } else {
      if (this.stalled) {
        this.buffet += dt * 7
        this.pitch = follow(this.pitch, -0.56 + 0.15 * input.pitch, 2.7)
        this.bank = follow(this.bank, 0.26 * Math.sin(this.buffet) + input.turn * 0.26, 5)
        this.heading += 0.3 * Math.sin(this.bank) * dt
        this.speed = clamp(this.speed + dt * (input.power * 11 - 6 * Math.sin(this.pitch)), 13, 86)
        if (this.speed > 27 && input.pitch <= 0 && this.pitch < -0.18) this.stalled = false
      } else if (this.approach) {
        const dz = (f.z - this.z) * this.direction,
          dx = f.x - this.x
        if (Math.abs(dx) < 110 && dz > 480) this.intercept = false
        const aim = this.intercept ? 690 : f.length * 0.35
        const error = wrap(
          bearing(dx, this.direction * (this.intercept ? dz - aim : Math.max(22, dz - aim))) - this.heading,
        )
        this.bank = follow(this.bank, clamp(error * 1.6, -0.72, 0.72), 5)
        this.heading += clamp(error * 3, -0.7, 0.7) * dt
        this.speed = follow(this.speed, this.intercept ? 48 : clamp(dz * 0.069, 29, 65), 1.6)
        const slope = this.intercept
          ? (this.height - this.glideHeight) / 240
          : this.height / Math.max(10, dz - f.length * 0.22)
        this.pitch = follow(this.pitch, -Math.atan(clamp(slope, -0.36, 0.55)), 6)
        if (!this.intercept && this.height < 0.18 && dz < f.length * 0.33) this.height = 0
      } else {
        // Rudder produces a flatter, skidding turn with slight secondary roll.
        // A bank redirects lift. Pulling back in the bank tightens the turn.
        this.bank = follow(this.bank, clamp(input.turn * 0.94 + this.rudder * 0.115, -1.03, 1.03), 4.8)
        const bankTurn = Math.tan(this.bank) * 15.5 * (1 + 0.53 * input.pitch)
        const yawTurn = this.rudder * 8.6
        this.heading += ((bankTurn + yawTurn) * dt) / this.speed
        // Convert speed to climb. A steep bank raises the speed needed to hold altitude.
        const drag = (this.flaps / 30) * (this.speed / 36) ** 2 * 1.9 + Math.abs(this.slip) * 3
        this.speed = clamp(this.speed + dt * (input.power * 14 - 9.8 * Math.sin(this.pitch) - drag), 13, 86)
        if (this.speed < this.stallSpeed) {
          this.stalled = true
          this.buffet = 0
        }
        const overRunway = fields.some(
          (a) => Math.abs(a.x - this.x) < a.width / 2 && Math.abs(a.z - this.z) < a.length / 2 + 100,
        )
        const flare = overRunway && this.height < 10 && this.speed < 49
        this.pitch = follow(
          this.pitch,
          Math.max(flare ? -0.14 : -0.48, input.pitch * 0.48 * Math.cos(this.bank) - 0.077 * (1 - Math.cos(this.bank))),
          flare ? 8 : 4,
        )
      }
    }
    // Movement into and out of a bank deflects the ailerons in opposite directions.
    // The same linkages drive the automatic climb, flare and assisted turns.
    const manual = this.phase === 'flight' && !this.approach
    const rollControl = (this.bank - oldBank) / (dt * 3.3) + (manual ? 0.32 * input.turn : 0)
    const pitchControl = (this.pitch - oldPitch) / (dt * 1.55) + (manual ? 0.55 * input.pitch : 0)
    this.aileron = follow(this.aileron, clamp(this.phase === 'roll' ? input.turn : rollControl, -1, 1), 13)
    this.elevator = follow(this.elevator, clamp(this.phase === 'roll' ? input.pitch : pitchControl, -1, 1), 12)
    if (this.approach) this.rudder = follow(this.rudder, this.bank * 0.38, 6)
    const travel = this.speed * dt
    this.x += Math.sin(this.heading) * travel * Math.cos(this.pitch)
    this.z -= Math.cos(this.heading) * travel * Math.cos(this.pitch)
    this.height = clamp(this.height + travel * Math.sin(this.pitch) - (this.stalled ? dt * 6 : 0), 0, 900)
    if (this.phase !== 'flight') return
    if (Math.hypot(this.x - 900, this.z + 1500) > 5500) return this.crash('You flew beyond the valley.')
    const impact = this.obstacles?.contact(this)
    if (impact) return this.crash(impact)
    if (this.height > 0) return
    if (this.stalled) return this.crash('Stalled. Add power and lower the nose to recover.')
    const id = fields.findIndex((a) => Math.abs(a.x - this.x) < a.width / 2 && Math.abs(a.z - this.z) < a.length / 2)
    if (id < 0) return this.crash('Touch down on a runway.')
    if (this.speed * 1.94384 >= 95) return this.crash('Slow below 95 knots before landing.')
    if (Math.abs(this.bank) > 0.32 || Math.abs(Math.sin(this.heading)) > 0.38)
      return this.crash('Level your wings and line up with the runway.')
    if (this.pitch < -0.29 && !this.approach) return this.crash('Ease the nose up before touchdown.')
    this.heading = Math.cos(this.heading) > 0 ? 0 : Math.PI
    this.bank = 0
    this.home = this.target = id
    this.visited.add(id)
    this.approach = false
    this.phase = 'landing'
  }
}

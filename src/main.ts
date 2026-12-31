import { sketch } from './sketch'
import './style.css'
import * as T from 'three'
import { Flight, fields, clamp } from './flight'
import { Obstacles } from './obstacles'
import { createWorld } from './world'
import { aircraft } from './plane'
import { el, hud, paper } from './hud'
import { savePhoto } from './photo'
import { bindView } from './view'

if ((navigator as Navigator & { standalone?: boolean }).standalone) {
  const root = document.documentElement
  root.classList.add('standalone')
  const fit = () => {
    const short = Math.min(screen.width, screen.height),
      long = Math.max(screen.width, screen.height),
      w = root.clientWidth
    root.style.setProperty('--app-h', w === short ? `${long}px` : w === long ? `${short}px` : '100%')
  }
  new ResizeObserver(fit).observe(root)
  addEventListener('load', fit)
}
for (const name of ['gesturestart', 'gesturechange']) addEventListener(name, (e) => e.preventDefault())
const app = el('app'),
  canvas = el('view') as HTMLCanvasElement
let touch = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch')
app.classList.toggle('touch', touch)
const flight = new Flight()
const viewControl = bindView(canvas, el('recenter'))
const keys = new Set<string>()
let stickX = 0,
  stickY = 0,
  menu = '',
  mute = false
let audio: AudioContext, motor: OscillatorNode, volume: GainNode
function audioStart() {
  if (mute || !window.AudioContext) return
  if (!audio) {
    audio = new AudioContext()
    volume = audio.createGain()
    volume.gain.value = 0
    volume.connect(audio.destination)
    motor = audio.createOscillator()
    motor.setPeriodicWave(
      audio.createPeriodicWave(
        new Float32Array(10),
        Float32Array.from([0, 0.8, 0.6, 0.2, 0.35, 0.08, 0.15, 0.04, 0.01, 0.07]),
      ),
    )
    motor.connect(volume)
    motor.start()
  }
  if (audio.state === 'suspended') void audio.resume()
}
function sound() {
  mute = !mute
  el('sound').setAttribute('aria-pressed', String(!mute))
  audioStart()
}
const stick = el('stick')
function centre() {
  stickX = stickY = 0
  stick.children[0].setAttribute('style', '')
}
function moveStick(e: PointerEvent) {
  const rect = stick.getBoundingClientRect(),
    radius = rect.width * 0.31
  stickX = clamp((e.clientX - rect.x - rect.width / 2) / radius, -1, 1)
  stickY = clamp((rect.y + rect.height / 2 - e.clientY) / radius, -1, 1)
  stick.children[0].setAttribute('style', 'transform:translate(' + stickX * radius + 'px,' + -stickY * radius + 'px)')
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  moveStick(e)
}
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) moveStick(e)
}
stick.onlostpointercapture = centre
function hold(id: string, code: () => string) {
  const b = el(id)
  let held = ''
  b.onpointerdown = (e) => {
    if (e.button !== 0 || held) return
    b.setPointerCapture(e.pointerId)
    held = code()
    keys.add(held)
    audioStart()
    if (held === 'Space') flight.toggleLanding()
  }
  b.onlostpointercapture = () => {
    keys.delete(held)
    held = ''
  }
}
hold('action', () => (flight.phase === 'flight' ? 'Space' : 'KeyW'))
hold('faster', () => 'KeyW')
hold('slower', () => 'KeyS')
hold('yaw-left', () => 'KeyQ')
hold('yaw-right', () => 'KeyE')
el('flaps').onclick = () => flight.cycleFlaps()
el('prev').onclick = () => flight.cycle(-1)
el('next').onclick = () => flight.cycle(1)
el('sound').onclick = sound
function panel(mode: string) {
  menu = mode
  keys.clear()
  centre()
  el('overlay').hidden = !menu
  el('hud').inert = !!menu
  if (!menu) {
    el('resume').blur()
    return
  }
  const lost = mode === 'crash',
    help = mode === 'help'
  el('title').textContent = lost ? 'Flight ended' : help ? 'Flight controls' : 'Paused'
  el('message').textContent = lost
    ? flight.reason
    : help
      ? 'Visit all three airfields.'
      : fields[flight.home].name + ' → ' + fields[flight.target].name
  el('instructions').innerHTML = help
    ? (touch
        ? '<div>Stick <b>Roll & pitch</b></div><div>Yaw ‹ / › <b>Rudder</b></div><div>Flaps <b>0° / 15° / 30°</b></div><div>+ / − <b>Throttle</b></div><div>‹ / › <b>Airfield</b></div>'
        : '<div>W / S <b>Throttle</b></div><div>← / → or A / D <b>Roll</b></div><div>Q / E <b>Rudder</b></div><div>F <b>Flaps 0° / 15° / 30°</b></div><div>↑ / ↓ <b>Climb / dive</b></div><div>Tab <b>Change airfield</b></div><div>Esc / R <b>Pause / reset</b></div>') +
      '<p>Bank and pull up to turn tighter. Use rudder for small corrections. Drag to look around. Press Recenter to return behind the plane. ' +
      (touch ? 'Tap the camera' : 'Press C') +
      ' to take a photo. Press ' +
      (touch ? 'Land' : 'Space') +
      ' when prompted, or land manually at 55–95 knots. If you stall, add power and lower the nose.</p>'
    : ''
  el('resume').textContent = lost ? 'Try again' : help ? 'Got it' : 'Resume'
  el('restart').hidden = lost || help
  el('resume').focus()
}
el('pause').onclick = () => panel('pause')
el('help').onclick = () => panel('help')
function reset() {
  flight.reset()
  viewControl.recenter()
  panel('')
}
el('restart').onclick = reset
el('resume').onclick = () => (menu === 'crash' ? reset() : panel(''))
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    touch = true
    app.classList.add('touch')
  }
  audioStart()
})
addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (menu !== 'crash' && !e.repeat) panel(menu ? '' : 'pause')
    return
  }
  if (e.code === 'KeyR' && !e.repeat) return reset()
  if (menu) return
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault()
  if (e.repeat) return
  audioStart()
  if (e.code === 'Tab') flight.cycle(e.shiftKey ? -1 : 1)
  if (e.key === '?') panel('help')
  if (e.code === 'KeyC') el('photo').click()
  if (e.code === 'KeyM') sound()
  if (e.code === 'KeyF') flight.cycleFlaps()
  if (e.code === 'Space') flight.toggleLanding()
  keys.add(e.code)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => {
  if (!menu && flight.phase !== 'ready') panel('pause')
  keys.clear()
  centre()
})
const key = (k: string) => Number(keys.has(k))

function run() {
  paper()
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false })
  const camera = new T.PerspectiveCamera(43, 1, 2, 14000)
  const scene = new T.Scene(),
    { body, prop, animate } = aircraft()
  flight.obstacles = new Obstacles()
  const environment = createWorld(scene, body, flight.obstacles)
  scene.add(body)
  const shade = body.clone()
  shade.material = new T.MeshBasicMaterial({ color: 0x747474, side: T.DoubleSide })
  for (const part of shade.children) (part as T.Mesh).material = shade.material
  scene.add(shade)
  const draw = sketch(renderer, scene)
  const photo = el('photo') as HTMLButtonElement
  photo.onclick = async () => {
    // WebGL can discard the displayed buffer. Redraw without advancing the flight.
    draw(camera)
    photo.disabled = true
    try {
      await savePhoto(canvas, Number(el('mist').style.opacity))
    } finally {
      photo.disabled = false
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3400000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  const rotationMatrix = new T.Matrix4()
  const f = flight,
    marker = el('marker')
  let previous = performance.now(),
    time = 0,
    air = 0,
    lastProp = previous
  function frame(now: number) {
    let dt = Math.min((now - previous) / 1000, 0.1)
    previous = now
    if (audio) {
      volume.gain.setTargetAtTime(menu || mute || !f.speed ? 0 : 0.068, audio.currentTime, 0.1)
      motor.frequency.setTargetAtTime(31 + f.speed * 0.97, audio.currentTime, 0.1)
    }
    if (menu) {
      lastProp = now
      return
    }
    time += dt
    const input = {
      turn: clamp(key('KeyD') + key('ArrowRight') - key('KeyA') - key('ArrowLeft') + stickX, -1, 1),
      yaw: key('KeyE') - key('KeyQ'),
      pitch: clamp(key('ArrowUp') - key('ArrowDown') + stickY, -1, 1),
      power: key('KeyW') - key('KeyS'),
    }
    while (dt > 0) {
      f.tick(Math.min(dt, 0.016), input)
      dt -= 0.016
    }

    air = clamp(f.height / 26, 0, 1)
    const taxi = 1 - clamp(f.speed / 30, 0, 1)
    body.position.set(f.x, 1.56 + f.height - 0.105 * taxi, f.z)
    body.rotation.set(f.pitch + 0.111 * taxi, -f.heading - f.slip, -f.bank, 'YXZ')
    animate(f)
    prop.rotation.z -= ((now - lastProp) / 1000) * (0.35 + f.speed * 1.16)
    lastProp = now
    shade.position.set(f.x + 0.58 + f.height * 0.25, 0.055, f.z - 1.1 + f.height * 0.36)
    // Flatten the rotated aircraft in world space, including moving surfaces.
    shade.matrixAutoUpdate = false
    shade.matrix.makeScale(1, 0.004, 1).multiply(rotationMatrix.makeRotationFromQuaternion(body.quaternion))
    shade.matrix.setPosition(shade.position)
    shade.matrixWorldNeedsUpdate = true
    shade.children.forEach((part, i) => part.quaternion.copy(body.children[i].quaternion))
    shade.visible = f.height < 60
    // Frame the entire wingspan, even in split-screen or portrait windows.
    const a = camera.aspect
    const halfWidth = clamp(0.32 + a * 0.21, 0.36, 0.95)
    const span = clamp(0.99 - a * 0.245, 0.49, 0.86)
    const radius = 6.35 / (halfWidth * span) + air * 4.2
    const tangent = halfWidth / a
    // Keep nearby scenery on takeoff, then improve depth precision for closely spaced fields and roads.
    camera.near = 2 + 4 * air
    camera.fov = (2 * Math.atan(tangent) * 180) / Math.PI
    camera.updateProjectionMatrix()
    const slope = (0.247 + air * 0.108) * tangent * 2 - f.pitch * 0.35
    const orbit = 0.138 * (1 - clamp(f.speed / 23, 0, 1)) * Math.min(1, a)
    const look = viewControl.angle
    const view = f.heading - orbit + look
    camera.position.set(f.x - radius * Math.sin(view), f.height + 1.56 + slope * radius, f.z + radius * Math.cos(view))
    camera.rotation.set(-Math.atan((0.157 + air * 0.104) * tangent * 2) + f.pitch * 0.36, -view, -f.bank * 0.14, 'YXZ')
    camera.updateMatrixWorld()
    el('mist').style.opacity = String(environment(camera, f, time) * 0.96)
    if (f.phase === 'crash') panel('crash')
    const target = fields[f.target],
      point = new T.Vector3(target.x, 24, target.z).project(camera)
    const x = (point.x + 1) / 2,
      y = (1 - point.y) / 2
    marker.hidden = Math.abs(look) > 0.1 || point.z > 1 || Math.abs(f.offset) > 1.5 || f.distance < 300
    marker.style.left = clamp(x * 100, 4, 96) + '%'
    marker.style.top = clamp(y * 100, 32, 82) + '%'
    hud(f, touch)
    draw(camera)
  }
  frame(previous)
  requestAnimationFrame(() => el('splash').classList.add('done'))
  renderer.setAnimationLoop(frame)
}
try {
  run()
} catch (error) {
  console.error(error)
  el('splash').textContent = 'Inkwing could not start. Enable WebGL 2 and reload.'
}
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  void navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')

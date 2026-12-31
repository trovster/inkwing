import { wrap } from './flight.ts'

export function bindView(canvas: HTMLCanvasElement, button: HTMLElement) {
  let angle = 0
  let drag: { id: number; x: number; angle: number } | undefined

  function recenter() {
    drag = undefined
    angle = 0
    button.hidden = true
  }
  button.onclick = recenter
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, angle }
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    angle = wrap(drag.angle + ((e.clientX - drag.x) * Math.PI * 2) / canvas.clientWidth)
  }
  canvas.onlostpointercapture = (e) => {
    if (drag?.id !== e.pointerId) return
    drag = undefined
    if (Math.abs(angle) < 1e-6) recenter()
    else button.hidden = false
  }
  return {
    get angle() {
      return angle
    },
    recenter,
  }
}

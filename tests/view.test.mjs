import test from 'node:test'
import assert from 'node:assert/strict'
import { bindView } from '../src/view.ts'

function setup() {
  const canvas = { clientWidth: 400, setPointerCapture() {} }
  const button = { hidden: true }
  const view = bindView(canvas, button)
  function drag(start, end) {
    canvas.onpointerdown({ pointerId: 1, button: 0, clientX: start })
    canvas.onpointermove({ pointerId: 1, clientX: end })
    canvas.onlostpointercapture({ pointerId: 1 })
  }
  return { canvas, button, view, drag }
}

test('drags accumulate after release and Recenter restores the chase view', () => {
  const { view, button, drag } = setup()
  drag(100, 100)
  assert.equal(button.hidden, true)
  drag(100, 200)
  assert.equal(view.angle, Math.PI / 2)
  assert.equal(button.hidden, false)
  drag(50, 100)
  assert.equal(view.angle, (3 * Math.PI) / 4)
  button.onclick()
  assert.equal(view.angle, 0)
  assert.equal(button.hidden, true)
})

test('a complete orbit restores the original view and hides Recenter', () => {
  const { view, button, drag } = setup()
  drag(300, 100)
  drag(300, 100)
  assert.equal(view.angle, 0)
  assert.equal(button.hidden, true)
})

test('a second touch cannot take over the view and a reset ends the drag', () => {
  const { canvas, view, button } = setup()
  canvas.onpointerdown({ pointerId: 1, button: 0, clientX: 100 })
  canvas.onpointerdown({ pointerId: 2, button: 0, clientX: 120 })
  canvas.onpointermove({ pointerId: 2, clientX: 200 })
  canvas.onlostpointercapture({ pointerId: 2 })
  assert.equal(view.angle, 0)
  canvas.onpointermove({ pointerId: 1, clientX: 200 })
  assert.equal(view.angle, Math.PI / 2)
  view.recenter()
  canvas.onpointermove({ pointerId: 1, clientX: 210 })
  canvas.onlostpointercapture({ pointerId: 1 })
  assert.equal(view.angle, 0)
  assert.equal(button.hidden, true)
})

import * as T from 'three'
import { random, surface } from './ink'

// Draw two crossing sets of strokes. Each mesh samples these in its own local coordinates.
function graphite() {
  const ctx = surface(768, 768),
    r = random(649)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 768, 768)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 180; i++) {
    const x = r() * 768,
      y = r() * 768,
      angle = (r() - 0.5) * 0.54
    const secondary = i % 2 === 0
    const count = 10 + r() * 38
    for (let k = 0; k < count; k++) {
      const a = x + 3.1 * k + r() * 3,
        b = y + (r() - 0.5) * 32 + k * 0.61
      const d = 14 + r() * 78
      const length = d * (secondary ? 0.62 : -0.81)
      ctx.strokeStyle = secondary ? '#007900' : '#930000'
      ctx.lineWidth = 0.38 + r() * 1.24
      for (const u of [-768, 0, 768])
        for (const v of [-768, 0, 768]) {
          if (a + u < -125 || a + u > 900 || b + v < -125 || b + v > 900) continue
          ctx.beginPath()
          ctx.moveTo(a + u, b + v)
          ctx.quadraticCurveTo(
            a + u + length * 0.5 + angle * d * 0.52 + r() * 3,
            b + v + d * 0.48,
            a + u + length + angle * d,
            b + v + d,
          )
          ctx.stroke()
        }
    }
  }
  const img = ctx.getImageData(0, 0, 768, 768)
  for (let i = 2; i < img.data.length; i += 4) img.data[i] = r() * 255
  ctx.putImageData(img, 0, 0)
  const map = new T.CanvasTexture(ctx.canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

// Stamp the graphite on the surfaces themselves, so a mark stays on the same
// runway slab, house or wing when the camera moves. Transparent sky art has
// its own hand-drawn textures and needs no additional layer.
function bindPencil(world: T.Scene) {
  const paper = graphite()
  const seen = new Set<T.Material>()
  world.traverse((object) => {
    if (!(object instanceof T.Mesh)) return
    const material = object.material
    if (!(material instanceof T.MeshBasicMaterial) || material.transparent || !material.fog || seen.has(material))
      return
    seen.add(material)
    const flat = object.geometry instanceof T.PlaneGeometry
    const scale = flat && object.geometry.parameters.width > 1000 ? 0.009 : flat ? 0.048 : 0.095
    material.customProgramCacheKey = () => 'ink-' + scale
    material.onBeforeCompile = (shader) => {
      shader.uniforms.pencilSheet = { value: paper }
      shader.vertexShader =
        'varying vec2 pencilUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        pencilUV = ${flat ? 'position.xy' : 'position.xz + position.y*vec2(.48,-.91)'} * ${scale};
      `,
        )
      shader.fragmentShader =
        'varying vec2 pencilUV; uniform sampler2D pencilSheet;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 marks=texture2D(pencilSheet,pencilUV).rgb;
        float density=1.-smoothstep(.42,.98,diffuseColor.r);
        float strokes=dot(marks.rg,vec2(.64,.39));
        diffuseColor.rgb*=1.-strokes*(.12+.76*density);
        diffuseColor.rgb+=vec3((marks.b-.5)*.052 + marks.g*.021);
        diffuseColor.rgb=max(diffuseColor.rgb,vec3(0.));
      `,
        )
    }
  })
}

export function sketch(renderer: T.WebGLRenderer, world: T.Scene) {
  bindPencil(world)
  const target = new T.WebGLRenderTarget(1, 1, { samples: 2 })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const pixel = new T.Vector2(),
    size = new T.Vector2()
  const material = new T.ShaderMaterial({
    uniforms: { image: { value: target.texture }, pixel: { value: pixel } },
    vertexShader: `
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image;
      uniform vec2 pixel;
      float gray(vec2 p){return sqrt(texture2D(image,p).r);}
      void main(){
        vec2 p=coord;
        float tone=gray(p);
        vec2 u=vec2(pixel.x,0.),v=vec2(0.,pixel.y);
        float a=gray(p-u),b=gray(p+u),c=gray(p-v),d=gray(p+v);
        float dark=min(min(a,b),min(c,d));
        float edge=max(max(a,b),max(c,d))-dark;
        // A second, lighter outline follows the rendered contours only.
        float ink=smoothstep(.13,.52,edge)*(tone-dark)*.52;
        vec2 offset=pixel*vec2(2.25,-1.15);
        float ghost=max(0.,tone-gray(p+offset))*.23+max(0.,tone-gray(p-offset*1.3))*.12;
        float base=mix(tone,1.,.25*smoothstep(.16,.82,tone));
        float value=max(.038,base-ink-ghost);
        gl_FragColor=vec4(vec3(clamp(value,0.,1.)),1.);
      }
    `,
    depthWrite: false,
    depthTest: false,
  })
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  return (view: T.Camera) => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    pixel.set(1 / renderer.domElement.clientWidth, 1 / renderer.domElement.clientHeight)
    renderer.setRenderTarget(target)
    renderer.render(world, view)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
}

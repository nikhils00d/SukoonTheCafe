import * as THREE from 'three'

const cream = '#f4e4ca'
const coffee = '#3e261b'
const caramel = '#a66d48'
const ceramic = '#d6a780'
const glaze = '#edc6a1'
const surfaceY = 0.915

export function createCupScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(cream, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(33, 1, 0.008, 32)
  const cup = new THREE.Group()
  scene.add(cup)
  const material = (color: string) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
  const mesh = (geometry: THREE.BufferGeometry, color: string) => {
    const result = new THREE.Mesh(geometry, material(color))
    cup.add(result)
    return result
  }
  const lathe = (points: number[][], color: string) =>
    mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 96), color)

  lathe([[0.01, .06], [.44, .06], [.57, .09], [.65, .17], [.72, .31], [.77, .49], [.8, .72], [.81, .98]], ceramic)
  lathe([[.48, .06], [.56, .09], [.63, .155], [.695, .255]], caramel)
  lathe([[.735, .80], [.757, .93], [.761, .98]], glaze)
  const rim = mesh(new THREE.TorusGeometry(.784, .025, 12, 96), '#efd3b3')
  rim.rotation.x = Math.PI / 2
  rim.position.y = .98

  const handleCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(.77, .83, 0),
    new THREE.Vector3(1.63, .98, 0),
    new THREE.Vector3(1.52, .32, 0),
    new THREE.Vector3(.70, .31, 0),
  )
  mesh(new THREE.TubeGeometry(handleCurve, 64, .079, 14, false), caramel)
  const handleGlaze = mesh(new THREE.TubeGeometry(handleCurve, 64, .059, 12, false), ceramic)
  handleGlaze.position.z = .034

  const coffeeDisk = mesh(new THREE.CircleGeometry(.765, 96), coffee)
  coffeeDisk.rotation.x = -Math.PI / 2
  coffeeDisk.position.y = surfaceY

  const ripple = mesh(new THREE.RingGeometry(.43, .439, 96), '#936044')
  ripple.rotation.x = -Math.PI / 2
  ripple.position.y = surfaceY + .002
  ripple.material.transparent = true
  ripple.material.depthWrite = false

  const shadow = mesh(new THREE.CircleGeometry(1, 80), '#a66d48')
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.set(1.16, .63, 1)
  shadow.position.set(.13, .001, 0)
  shadow.material.transparent = true
  shadow.material.opacity = .16
  shadow.material.depthWrite = false

  const ease = (from: number, to: number, progress: number) => {
    const x = THREE.MathUtils.clamp((progress - from) / (to - from), 0, 1)
    return x * x * x * (x * (x * 6 - 15) + 10)
  }
  function render(p: number) {
    const narrow = Math.max(1, .85 / camera.aspect)
    const establish = ease(0, .27, p)
    const arc = ease(.075, .565, p) * Math.PI / 2
    const drive = ease(.35, .96, p)
    const radius = THREE.MathUtils.lerp(6.7 * narrow, -.075, drive) - .24 * establish * (1 - drive)
    const targetY = THREE.MathUtils.lerp(1.20, surfaceY - .35, ease(.01, .48, p))
    const eyeY = surfaceY + Math.sin(arc) * radius - .105 * (1 - ease(0, .35, p))
    const x = .18 * (1 - ease(.07, .5, p))
    camera.position.set(x, eyeY, Math.cos(arc) * Math.max(0, radius))
    camera.up.set(0, Math.cos(arc), -Math.sin(arc))
    camera.lookAt(x, targetY, 0)
    ripple.material.opacity = .50 * ease(.54, .65, p) * (1 - ease(.65, .79, p))
    ripple.scale.setScalar(.70 + .85 * ease(.54, .79, p))
    renderer.render(scene, camera)
  }
  return {
    resize(width: number, height: number) {
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      const pixelCap = Math.sqrt(1_250_000 / Math.max(width * height, 1))
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, pixelCap))
      renderer.setSize(width, height, false)
    },
    render,
    dispose() {
      cup.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          object.material.dispose()
        }
      })
      renderer.dispose()
    },
  }
}


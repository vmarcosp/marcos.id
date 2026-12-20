const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

function sampleForm(count: number, layer: number) {
  return Array.from({ length: count }, (_, index) => {
    const u = index * 2.39996323
    const v = index * 1.75634 + .45 * Math.sin(u * 3)
    const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v)
    const radius = 1 + .39 * cv + .13 * Math.sin(5 * u + .9 * sv)
    return {
      x: radius * cu, y: radius * su, z: .48 * sv + .42 * Math.sin(2 * u + .5 * layer),
      cu, su, cv, sv, dx: 0, dy: 0, vx: 0, vy: 0,
    }
  })
}

function mountLight(canvas: HTMLCanvasElement, controls: HTMLElement) {
  let ctx: CanvasRenderingContext2D | null = null
  const pause = controls.querySelector<HTMLButtonElement>('.motion')
  const shift = controls.querySelector<HTMLButtonElement>('.shift')
  const study = canvas.parentElement
  if (!pause || !shift || !study) return

  const compact = window.matchMedia('(max-width: 650px), (hover: none) and (pointer: coarse)')
  let interactive = false
  const usesCanvas = () => interactive || !compact.matches
  const updatePosters = () => {
    study.classList.toggle('drifting', compact.matches && visible && running && !document.hidden && !motionPreference.matches)
  }

  const palette = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31
    return `rgba(${Math.round(91 + 154 * t)},${Math.round(98 + 124 * t)},${Math.round(79 + 102 * t)},${.21 + .76 * t})`
  })
  let forms: ReturnType<typeof sampleForm>[] | undefined
  let running = !motionPreference.matches, visible = false
  let width = 0, height = 0, frame = 0, last = 0, time = 0
  let needsResize = true
  let mouseX = .6, mouseY = .45, viewX = .6, viewY = .45
  let hovering = false, lastMove = 0, brushVX = 0, brushVY = 0
  let flash = 0, light = 0, targetLight = 0

  function schedule() {
    if (usesCanvas() && !frame && visible && !document.hidden && width && height) {
      frame = requestAnimationFrame(render)
    }
  }

  function stopFrame() {
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
  }

  const render = (now: number) => {
    frame = 0
    ctx ??= canvas.getContext('2d')
    if (!ctx) {
      controls.hidden = true
      return
    }
    // Leave alternate frames for scroll and other browser work on 60 Hz displays.
    if (running && last && now - last < 1000 / (compact.matches ? 24 : 30) - 1) {
      schedule()
      return
    }
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0
    last = now
    if (running) time += dt
    const ease = !running || motionPreference.matches ? 1 : 1 - Math.exp(-dt * 14)
    viewX += (mouseX - viewX) * ease
    viewY += (mouseY - viewY) * ease
    light += (targetLight - light) * ease
    flash *= Math.exp(-dt * 1.9)

    if (needsResize) {
      const density = Math.min(window.devicePixelRatio, compact.matches ? 1.15 : 1.6)
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
      needsResize = false
    }
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const mobile = width <= 650
    const brushRadius = Math.min(125, Math.max(65, width * .09))
    const brushX = mouseX * width, brushY = mouseY * height
    const decay = Math.exp(-dt * 12)
    brushVX *= decay
    brushVY *= decay

    forms ??= compact.matches
      ? [sampleForm(1400, 0), sampleForm(480, 1)]
      : [sampleForm(4200, 0), sampleForm(1400, 1)]
    for (const [layer, points] of forms.entries()) {
      const scale = Math.min(width * (mobile ? .235 : .16), height * .38) * (layer ? .43 : 1)
      const ox = width * (mobile ? (layer ? .18 : .62) : (layer ? .46 : .72))
      const oy = height * (mobile ? (layer ? .36 : .30) : (layer ? .40 : .46))
      const a = time * .18 + (viewX - .5) * 1.1 + light * .23 + layer * 1.7
      const b = .77 + .16 * Math.sin(time * .27) + (viewY - .5) * .65 + layer * .2
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
      const cosLight = Math.cos(light - a * 1.8), sinLight = Math.sin(light - a * 1.8)
      const tangentCos = Math.cos(a + .4), tangentSin = Math.sin(a + .4)
      const paths = palette.map(() => new Path2D())

      for (const point of points) {
        const { x, y, z, cu, su, cv, sv } = point
        const rx = x * ca - y * sa, ry = x * sa + y * ca
        const depth = ry * sb + z * cb
        const shimmer = (cu * cosLight - su * sinLight) * .44 + (sv * cb + cv * sb) * .22 + depth * .25
        const glow = Math.max(0, Math.min(1, .47 + shimmer))
        const spread = 1 + flash * .09 * (1 + sv)
        let sx = ox + rx * scale * spread, sy = oy + (ry * cb - z * sb) * scale * spread
        let pushX = 0, pushY = 0

        if (hovering && running) {
          const dx = sx - brushX, dy = sy - brushY
          const distanceSquared = dx * dx + dy * dy
          if (distanceSquared < brushRadius * brushRadius) {
            const distance = Math.sqrt(distanceSquared)
            const weight = (1 - distance / brushRadius) ** 2
            const force = weight * brushRadius / (distance + 4)
            pushX = (dx - dy * .62) * force + brushVX * weight * .065
            pushY = (dy + dx * .62) * force + brushVY * weight * .065
          }
        }
        // Integrate the spring only on strokes touched by the brush.
        if (running && (pushX || pushY || point.vx || point.vy)) {
          point.vx = (point.vx + (pushX - point.dx) * 330 * dt) * decay
          point.vy = (point.vy + (pushY - point.dy) * 330 * dt) * decay
          point.dx += point.vx * dt
          point.dy += point.vy * dt
          if (Math.abs(point.dx) + Math.abs(point.dy) + Math.abs(point.vx) + Math.abs(point.vy) < .001) {
            point.dx = point.dy = point.vx = point.vy = 0
          }
        }
        sx += point.dx
        sy += point.dy
        const length = scale * (.01 + .023 * glow)
        const path = paths[Math.round(glow * (paths.length - 1))]
        path.moveTo(sx, sy)
        path.lineTo(sx + length * (cu * tangentCos - su * tangentSin) + point.vx * .009,
                    sy + length * (su * tangentCos + cu * tangentSin) * cb + point.vy * .009)
      }
      ctx.lineWidth = Math.max(.9, scale * .009)
      ctx.lineCap = 'round'
      for (const [i, path] of paths.entries()) {
        ctx.strokeStyle = palette[i]
        ctx.stroke(path)
      }
    }
    if (!study.hasAttribute('data-painted')) study.setAttribute('data-painted', '')
    if (running) schedule()
  }

  const updateButton = () => {
    pause.textContent = running ? 'Ⅱ' : '▷'
    pause.setAttribute('aria-label', running ? 'Pause animation' : 'Play animation')
  }

  function shiftLight() {
    interactive = true
    targetLight += 1.7
    flash = running && !motionPreference.matches ? 1 : 0
    schedule()
  }

  shift.addEventListener('click', shiftLight)
  canvas.addEventListener('click', shiftLight)
  pause.addEventListener('click', () => {
    running = !running
    if (running && motionPreference.matches) interactive = true
    stopFrame()
    updateButton()
    updatePosters()
    if (running) schedule()
  })
  motionPreference.addEventListener('change', () => {
    running = !motionPreference.matches
    hovering = false
    flash = 0
    stopFrame()
    updateButton()
    updatePosters()
    if (running) schedule()
  })
  canvas.addEventListener('pointermove', event => {
    if (!running || motionPreference.matches || !usesCanvas()) return
    const x = event.offsetX / width, y = event.offsetY / height
    const now = performance.now()
    const elapsed = Math.max(.012, (now - lastMove) / 1000)
    if (hovering) {
      brushVX = Math.max(-900, Math.min(900, (x - mouseX) * width / elapsed))
      brushVY = Math.max(-900, Math.min(900, (y - mouseY) * height / elapsed))
    }
    mouseX = x
    mouseY = y
    hovering = true
    lastMove = now
  })
  function releaseBrush() {
    hovering = false
    brushVX = brushVY = 0
    if (running) {
      mouseX = .6
      mouseY = .45
    }
  }
  canvas.addEventListener('pointerleave', releaseBrush)
  canvas.addEventListener('pointercancel', releaseBrush)

  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width
    height = entry.contentRect.height
    needsResize = true
    if (running || forms) schedule()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updatePosters()
    if (visible && (running || forms)) schedule()
    else stopFrame()
  }).observe(canvas)
  document.addEventListener('visibilitychange', () => {
    updatePosters()
    if (document.hidden) stopFrame()
    else if (running || forms) schedule()
  })
  compact.addEventListener('change', () => {
    stopFrame()
    forms = undefined
    interactive = false
    study.removeAttribute('data-painted')
    // Release the animation surface while the static posters are visible.
    canvas.width = canvas.height = 0
    needsResize = true
    updatePosters()
    if (running) schedule()
  })
  updateButton()
  controls.hidden = false
}

function mountLeaf(leaf: SVGSVGElement) {
  const paths = Array.from(leaf.querySelectorAll('path'))
  let visible = false, frame = 0, previous = 0
  function fold() {
    frame = 0
    const progress = motionPreference.matches ? .5 : Math.max(0, Math.min(1, 1 - leaf.getBoundingClientRect().top / innerHeight))
    const flex = Math.round(14 * (progress - .5) * 100) / 100
    if (flex === previous) return
    previous = flex
    paths.forEach((path, index) => {
      const rib = (index / (paths.length - 1)) * 2 - 1
      path.setAttribute('d', `M18 148 C92 ${86 + rib * 74 + flex} 194 ${99 + rib * 61 - flex} 302 37`)
    })
  }
  function schedule() {
    if (!frame && visible && !motionPreference.matches) frame = requestAnimationFrame(fold)
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }).observe(leaf)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  motionPreference.addEventListener('change', fold)
}

const canvas = document.querySelector<HTMLCanvasElement>('#light')
const controls = document.querySelector<HTMLElement>('.controls')
const leaf = document.querySelector<SVGSVGElement>('.echo')
if (canvas && controls) mountLight(canvas, controls)
if (leaf) mountLeaf(leaf)

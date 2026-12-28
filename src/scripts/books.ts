const storagePrefix = 'marcos.id/books/v1/'

function readPreference(key: string) {
  try {
    return localStorage.getItem(storagePrefix + key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string | number) {
  try {
    localStorage.setItem(storagePrefix + key, String(value))
  } catch {
    // The live page still works when storage is unavailable.
  }
}

function bindPageTurn(art: SVGSVGElement, rows: HTMLElement[], reducedMotion: MediaQueryList) {
  const namespace = 'http://www.w3.org/2000/svg'
  const sheet = document.createElementNS(namespace, 'g')
  sheet.style.display = 'none'
  art.append(sheet)
  const strokes = Array.from({ length: 17 }, (_, index) => {
    const path = document.createElementNS(namespace, 'path')
    path.setAttribute('fill', index ? 'none' : 'var(--paper)')
    path.setAttribute('stroke-width', index ? '.64' : '1.5')
    sheet.append(path)
    return path
  })
  let frame = 0

  function flip() {
    if (reducedMotion.matches) return
    cancelAnimationFrame(frame)
    const start = performance.now()

    function draw(now: number) {
      const progress = Math.max(0, Math.min(1, (now - start) / 610))
      if (progress >= 1 || reducedMotion.matches) {
        sheet.style.display = 'none'
        return
      }
      const angle = Math.PI * (.5 - .5 * Math.cos(progress * Math.PI))
      const x = 101 * Math.cos(angle)
      const rise = Math.sin(angle)
      const y = -57 - 69 * rise - 9 * Math.cos(angle)
      const cx = x * .33 + 19 * rise
      const cy = -73 - 16 * rise
      sheet.style.display = ''
      for (const [index, path] of strokes.entries()) {
        const offset = index / strokes.length
        const bend = `M${155 - 25 * offset} ${150 - 73 * offset} q${cx} ${cy} ${x} ${y}`
        path.setAttribute('d', index ? bend : `${bend} l-25 -73 q${cx - x} ${cy - y} ${-x} ${-y} Z`)
      }
      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
  }

  for (const row of rows) {
    row.addEventListener('pointerenter', flip)
    row.addEventListener('focusin', event => {
      if (!row.contains(event.relatedTarget as Node | null) && (event.target as HTMLElement).matches(':focus-visible')) flip()
    })
  }
}

function bindBookshelf(root: HTMLElement) {
  const shelf = root.querySelector<HTMLElement>('[data-book-list]')!
  const controls = shelf.querySelector<HTMLElement>('[data-book-controls]')!
  const favoritesButton = controls.querySelector<HTMLButtonElement>('[data-filter="favorites"]')!
  const allButton = controls.querySelector<HTMLButtonElement>('[data-filter="all"]')!
  const soundButton = controls.querySelector<HTMLButtonElement>('[data-book-sound]')!
  const empty = shelf.querySelector<HTMLElement>('[data-books-empty]')!
  const status = shelf.querySelector<HTMLElement>('[data-books-status]')!
  const rows = [...shelf.querySelectorAll<HTMLElement>('[data-book]')]
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const favorites = rows.filter(row => row.dataset.favorite === 'true').length

  function showBooks(view: 'favorites' | 'all') {
    const onlyFavorites = view === 'favorites'
    for (const row of rows) row.hidden = onlyFavorites && row.dataset.favorite !== 'true'
    shelf.dataset.view = view
    favoritesButton.setAttribute('aria-pressed', String(onlyFavorites))
    allButton.setAttribute('aria-pressed', String(!onlyFavorites))
    empty.hidden = !onlyFavorites || favorites > 0
    status.textContent = `Showing ${onlyFavorites ? favorites : rows.length} of ${rows.length} books.`
  }

  favoritesButton.addEventListener('click', () => showBooks('favorites'))
  allButton.addEventListener('click', () => showBooks('all'))
  showBooks('favorites')
  controls.hidden = false

  const art = root.querySelector<SVGSVGElement>('[data-book-art]')
  if (art) bindPageTurn(art, rows, reducedMotion)

  let soundEnabled = readPreference('sound') !== 'off'
  let audio: AudioContext | undefined

  function renderSound() {
    soundButton.setAttribute('aria-pressed', String(soundEnabled))
    soundButton.title = soundEnabled ? 'Mute like sounds' : 'Enable like sounds'
  }

  soundButton.addEventListener('click', () => {
    soundEnabled = !soundEnabled
    savePreference('sound', soundEnabled ? 'on' : 'off')
    renderSound()
  })
  renderSound()

  async function pop() {
    if (!soundEnabled) return
    try {
      const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Audio) return
      if (!audio || audio.state === 'closed') audio = new Audio()
      if (audio.state !== 'running') await audio.resume()
      if (!soundEnabled || audio.state !== 'running') return
      const start = audio.currentTime
      const pitch = .94 + Math.random() * .12
      // A short bubble sound followed by a quieter pop.
      for (const [delay, from, to, peak, length] of [[0, 330, 900, .145, .095], [.072, 660, 1420, .066, .084]]) {
        const at = start + delay
        const wave = audio.createOscillator()
        const gain = audio.createGain()
        wave.frequency.setValueAtTime(from * pitch, at)
        wave.frequency.exponentialRampToValueAtTime(to * pitch, at + .038)
        wave.frequency.exponentialRampToValueAtTime(to * pitch * .86, at + length)
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime(peak, at + .006)
        gain.gain.exponentialRampToValueAtTime(.0001, at + length)
        wave.connect(gain).connect(audio.destination)
        wave.start(at)
        wave.stop(at + length + .002)
      }
    } catch {
      // Feedback stays visible if the browser blocks audio.
    }
  }

  function storedLikes(key: string) {
    const value = readPreference(key)
    if (value === null) return undefined
    const count = Number(value)
    return Number.isSafeInteger(count) && count >= 0 ? count : undefined
  }

  for (const row of rows) {
    const key = 'likes/' + row.dataset.book
    const title = row.dataset.title!
    const button = row.querySelector<HTMLButtonElement>('[data-book-like]')!
    const icon = button.querySelector('svg')!
    const count = button.querySelector<HTMLElement>('[data-like-count]')!
    let likes = storedLikes(key) ?? 0

    function paint() {
      button.hidden = false
      count.textContent = likes.toLocaleString('en-US')
      button.classList.toggle('liked', likes > 0)
      button.setAttribute('aria-label', `Like ${title}. ${likes} ${likes === 1 ? 'like' : 'likes'}`)
    }

    paint()
    button.addEventListener('click', () => {
      likes = Math.min(Number.MAX_SAFE_INTEGER, (storedLikes(key) ?? likes) + 1)
      savePreference(key, likes)
      paint()
      void pop()
      if (!reducedMotion.matches) {
        icon.getAnimations().forEach(animation => animation.cancel())
        icon.animate([
          { transform: 'scale(.87)' },
          { transform: 'scale(1.32) rotate(-9deg)', offset: .37 },
          { transform: 'scale(1)' },
        ], { duration: 300, easing: 'ease-out' })
      }
      status.textContent = `${title} has ${likes} ${likes === 1 ? 'like' : 'likes'}.`
    })

    window.addEventListener('storage', event => {
      if (event.key === storagePrefix + key || event.key === null) {
        likes = storedLikes(key) ?? 0
        paint()
      }
    })
  }
}

for (const shelf of document.querySelectorAll<HTMLElement>('[data-bookshelf]')) bindBookshelf(shelf)

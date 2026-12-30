import type { Language } from '../i18n'
import type { HomeCopy } from './content'
import { ASSETS, clamp, ease, isStill, isTouch, wait } from './env'
import keyData from './keys.json'

/*
 * First screen: a pre-rendered keyboard drawn on canvas. Keys react to the real keyboard and to
 * clicks, the headline types itself, and scrolling plays a 48-frame film. No WebGL involved.
 */

type Side = 'l' | 'p' // landscape / portrait picture set
type Sprite = number[] // sx, sy, w, h, x, y
interface KeySheet { w: number; h: number; keys: Record<string, { h: Sprite; p: Sprite }>; map: Record<string, number[][]> }

const SHEETS = keyData as unknown as Record<Side, KeySheet>
const FRAMES = 48

const CYRILLIC: Record<string, string> = {
  й: 'KeyQ', ц: 'KeyW', у: 'KeyE', к: 'KeyR', е: 'KeyT', н: 'KeyY', г: 'KeyU', ш: 'KeyI', щ: 'KeyO', з: 'KeyP', х: 'BracketLeft', ъ: 'BracketRight',
  ф: 'KeyA', ы: 'KeyS', в: 'KeyD', а: 'KeyF', п: 'KeyG', р: 'KeyH', о: 'KeyJ', л: 'KeyK', д: 'KeyL', ж: 'Semicolon', э: 'Quote',
  я: 'KeyZ', ч: 'KeyX', с: 'KeyC', м: 'KeyV', и: 'KeyB', т: 'KeyN', ь: 'KeyM', б: 'Comma', ю: 'Period',
}
const CYRILLIC_BY_CODE = Object.fromEntries(Object.entries(CYRILLIC).map(([char, code]) => [code, char]))
const PUNCTUATION: Record<string, string> = { ' ': 'Space', '.': 'Period', ',': 'Comma' }

function codeOf(input: string) {
  const char = input.toLowerCase()
  if (CYRILLIC[char] || PUNCTUATION[char]) return CYRILLIC[char] || PUNCTUATION[char]
  if (/[a-z]/.test(char)) return 'Key' + char.toUpperCase()
  if (/\d/.test(char)) return 'Digit' + char
  return /[ʻʼ']/.test(char) ? 'Quote' : null
}

function charOf(code: string, language: Language) {
  if (code === 'Space') return ' '
  if (language === 'ru' && CYRILLIC_BY_CODE[code]) return CYRILLIC_BY_CODE[code]
  if (code.startsWith('Key')) return code[3].toLowerCase()
  return code.startsWith('Digit') ? code[5] : ''
}

function isInside(x: number, y: number, polygon: number[][]) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

/** Film frames stay compressed in memory; only the neighbours of the current one are decoded. */
class Film {
  private blobs: Array<Blob | undefined> = []
  private bitmaps = new Map<number, ImageBitmap | null>()
  private run = 0
  private started = false

  constructor(private side: Side, private onDecoded: () => void) {}

  reset(side: Side) {
    this.stop()
    this.side = side
    if (this.started) void this.load()
  }

  stop() {
    this.run++
    this.blobs = []
    this.bitmaps.forEach((bitmap) => bitmap?.close())
    this.bitmaps.clear()
  }

  async load() {
    this.started = true
    const run = this.run
    const side = this.side
    // Every 8th frame first, then 4th, 2nd and the rest: a fast scroll always has something to show.
    const rank = (n: number) => n % 8 === 0 ? 0 : n % 4 === 0 ? 1 : n % 2 === 0 ? 2 : 3
    const order = [...Array(FRAMES).keys()].sort((a, b) => rank(a) - rank(b) || a - b)
    let next = 0
    const worker = async () => {
      while (next < order.length && run === this.run) {
        const n = order[next++]
        try {
          const response = await fetch(`${ASSETS}/film/${side}${String(n).padStart(2, '0')}.webp`)
          if (!response.ok) continue
          const blob = await response.blob()
          if (run === this.run) this.blobs[n] = blob
        } catch { /* a missing frame is replaced by its nearest neighbour */ }
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()])
  }

  private nearest(n: number) {
    let best = -1
    for (let i = 0; i < FRAMES; i++) if (this.blobs[i] && (best < 0 || Math.abs(i - n) < Math.abs(best - n))) best = i
    return best
  }

  get(n: number): [number, ImageBitmap] | null {
    const want = this.nearest(n)
    const run = this.run
    if (want < 0) return null
    for (const i of [want, want + 1, want - 1, want + 2, want + 3]) {
      const blob = this.blobs[i]
      if (!blob || this.bitmaps.has(i)) continue
      this.bitmaps.set(i, null)
      createImageBitmap(blob).then((bitmap) => {
        if (run !== this.run || !this.bitmaps.has(i)) { bitmap.close(); return }
        this.bitmaps.set(i, bitmap)
        this.onDecoded()
      }).catch(() => { if (run === this.run) this.bitmaps.delete(i) })
    }
    for (const [i, bitmap] of this.bitmaps) if (bitmap && Math.abs(i - want) > 5) { bitmap.close(); this.bitmaps.delete(i) }
    let result: [number, ImageBitmap] | null = null
    for (const [i, bitmap] of this.bitmaps) if (bitmap && (!result || Math.abs(i - n) < Math.abs(result[0] - n))) result = [i, bitmap]
    return result
  }
}

export interface StageElements {
  section: HTMLElement
  stage: HTMLElement
  base: HTMLImageElement
  canvas: HTMLCanvasElement
  say: HTMLElement
  headline: HTMLElement
  typed: HTMLElement
  foot: HTMLElement
  under: HTMLElement
}

export function mountStage(elements: StageElements, onEnter: (text: string) => void) {
  const { section, stage, base, canvas, say, headline, typed, foot, under } = elements
  const context = canvas.getContext('2d')!
  const listeners = new AbortController()
  const { signal } = listeners
  let alive = true
  let copy: HomeCopy | null = null
  let language: Language = 'ru'

  let side: Side = 'l'
  let measured = false
  let slim = false
  let focus: [number, number] = [.74, 1] // which part of the picture stays in the window
  let width = 0
  let height = 0
  let back: HTMLImageElement | null = null
  let sheet: HTMLImageElement | null = null
  let dirty = true
  let shownFrame = -1
  let progress = 0 // 0..1 through the pinned section

  let ready = () => {}
  const loaded = new Promise<void>((resolve) => { ready = resolve })
  const film = new Film(side, () => { dirty = true })

  /* ---------- keys ---------- */
  const down = new Map<string, { on: boolean; depth: number }>()
  const press = (code: string | null, on: boolean) => {
    if (!code || !SHEETS[side].keys[code]) return
    const state = down.get(code) || { on, depth: 0 }
    state.on = on
    down.set(code, state)
    dirty = true
  }
  const tap = async (code: string | null, ms: number) => { press(code, true); await wait(ms); press(code, false) }

  const fit = (imageWidth: number, imageHeight: number) => {
    const scale = Math.max(width / imageWidth, height / imageHeight)
    const focusX = slim ? focus[0] + (1 - focus[0]) * ease(progress * 2.5) : focus[0]
    return [scale, (width - imageWidth * scale) * focusX, (height - imageHeight * scale) * focus[1]] as const
  }

  function drawKeys() {
    if (!back || !sheet) return
    const data = SHEETS[side]
    const [scale, ox, oy] = fit(data.w, data.h)
    context.drawImage(back, ox, oy, data.w * scale, data.h * scale)
    for (const [code, { depth }] of down) {
      const sprite = depth > .66 ? data.keys[code]?.p : depth > .2 ? data.keys[code]?.h : null
      if (sprite) context.drawImage(sheet, sprite[0], sprite[1], sprite[2], sprite[3], ox + sprite[4] * scale, oy + sprite[5] * scale, sprite[2] * scale, sprite[3] * scale)
    }
  }

  function hit(event: MouseEvent) {
    if (progress > .02) return null
    const box = canvas.getBoundingClientRect()
    const ratio = width / box.width
    const data = SHEETS[side]
    const [scale, ox, oy] = fit(data.w, data.h)
    const x = ((event.clientX - box.left) * ratio - ox) / scale / data.w
    const y = ((event.clientY - box.top) * ratio - oy) / scale / data.h
    return Object.keys(data.map).find((code) => isInside(x, y, data.map[code])) || null
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    const box = canvas.getBoundingClientRect()
    width = Math.round(box.width * ratio)
    height = Math.round(box.height * ratio)
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    const aspect = box.width / box.height
    const nextSide: Side = aspect > .72 ? 'l' : 'p'
    dirty = true
    shownFrame = -1
    slim = aspect > .72 && aspect < 1.2
    focus = nextSide === 'p' ? [.55, .8] : [slim ? .76 : clamp(1 - (aspect - 1) * .35, .74, 1), aspect > 1.8 ? .55 : 1]
    if (!measured || nextSide !== side) {
      const first = !measured
      measured = true
      side = nextSide
      if (!first) void typeHeadline(false)
      back = sheet = null
      film.reset(side)
      Promise.all([loadImage(`${ASSETS}/hero/${nextSide}.webp`), loadImage(`${ASSETS}/hero/${nextSide}-keys.webp`)]).then(([picture, keys]) => {
        if (!alive || nextSide !== side) return
        back = picture
        sheet = keys
        dirty = true
        ready()
      }).catch(() => undefined) // the <picture> underneath stays visible
    }
    base.style.objectPosition = focus.map((value) => value * 100 + '%').join(' ')
  }

  /* ---------- frame loop ---------- */
  let last = 0
  let frame = 0
  function tick(time: number) {
    const delta = Math.min(50, time - last)
    last = time
    for (const [code, state] of down) {
      const depth = clamp(state.depth + (state.on ? delta / 55 : -delta / 110))
      if (depth !== state.depth) { state.depth = depth; dirty = true } else if (!state.on && !depth) down.delete(code)
    }
    const box = section.getBoundingClientRect()
    const visible = box.bottom > 0
    if (visible && !isStill) {
      const goal = clamp(-box.top / Math.max(1, box.height - stage.offsetHeight))
      const next = Math.abs(goal - progress) < .0008 ? goal : progress + (goal - progress) * (1 - Math.exp(-delta / 85))
      if (next !== progress) { progress = next; dirty = true }
      if (dirty) {
        say.style.opacity = foot.style.opacity = String(1 - ease(progress / .13))
        say.style.transform = `translateY(${-progress * 420}px)`
        under.style.opacity = String(ease((progress - .6) / .12))
        under.style.transform = `translateY(${(1 - ease((progress - .6) / .16)) * 40}px)`
      }
    }
    if (visible && dirty) {
      dirty = false
      const index = Math.round(clamp((progress - .02) / .8) * (FRAMES - 1))
      const shot = index < 1 || isStill ? null : film.get(index)
      if (!shot) { drawKeys(); shownFrame = -1 } else if (shot[0] !== shownFrame) {
        const [scale, ox, oy] = fit(shot[1].width, shot[1].height)
        context.drawImage(shot[1], ox, oy, shot[1].width * scale, shot[1].height * scale)
        shownFrame = shot[0]
      }
    }
    frame = requestAnimationFrame(tick)
  }

  /* ---------- headline and the visitor's own text ---------- */
  let job = 0
  let mine = ''
  const letters = () => [...headline.querySelectorAll<HTMLElement>('i')]
  const caret = () => { const node = document.createElement('b'); node.className = 'car'; return node }

  async function typeHeadline(animate: boolean) {
    if (!copy) return
    const me = ++job
    const lines = side === 'p' ? copy.h1m : copy.h1
    headline.setAttribute('aria-label', lines.join(' '))
    headline.replaceChildren(...lines.map((line) => {
      const row = document.createElement('span')
      row.setAttribute('aria-hidden', 'true')
      row.append(...[...line].map((char) => { const node = document.createElement('i'); node.textContent = char; return node }))
      return row
    }))
    const nodes = letters()
    const cursor = caret()
    const show = (node: HTMLElement) => { node.style.opacity = '1'; node.after(cursor) }
    if (!animate || isStill) { nodes.forEach(show); return }
    nodes[0].before(cursor)
    await Promise.race([Promise.all([loaded, document.fonts.ready]), wait(2500)])
    await wait(260)
    for (const node of nodes) {
      if (!alive || me !== job) return
      if (scrollY > innerHeight * .3) { nodes.forEach(show); return }
      const char = node.textContent || ''
      void tap(codeOf(char), 80)
      await wait(28)
      show(node)
      await wait(38 + Math.random() * 46 + (/[ ,]/.test(char) ? 60 : 0))
    }
    await wait(240)
    if (alive && me === job) void tap('Enter', 150)
  }

  function setMine(text: string) {
    mine = text.slice(0, 160)
    typed.hidden = !mine
    headline.style.display = mine ? 'none' : ''
    typed.className = 'typed' + (mine.length > 60 ? ' l3' : mine.length > 17 ? ' l2' : '')
    typed.replaceChildren(...(mine ? [mine, caret()] : []))
  }
  function append(char: string) {
    job++ // stops the headline animation
    letters().forEach((node) => { node.style.opacity = '1' })
    setMine(mine + char)
  }
  const submit = () => { if (alive) onEnter(mine) }

  /* ---------- input ---------- */
  const normalise = (code: string) => code === 'NumpadEnter' ? 'Enter' : code
  window.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement
    if (event.ctrlKey || event.metaKey || event.altKey || /^(TEXTAREA|INPUT|SELECT)$/.test(target.tagName) || scrollY > innerHeight * .4) return
    if (/^(Enter| )$/.test(event.key) && target.closest?.('a,button')) return
    press(normalise(event.code), true)
    if (event.isComposing) return
    if (event.key === 'Enter') { if (!event.repeat) setTimeout(submit, 260) }
    else if (event.key === 'Backspace') setMine(mine.slice(0, -1))
    else if (event.key.length === 1) {
      if (event.key === ' ') { if (!mine) return; event.preventDefault() }
      append(event.key)
    }
  }, { signal })
  window.addEventListener('keyup', (event) => press(normalise(event.code), false), { signal })
  window.addEventListener('blur', () => [...down.keys()].forEach((code) => press(code, false)), { signal })
  window.addEventListener('resize', resize, { signal })

  let held: string | null = null
  canvas.addEventListener('pointerdown', (event) => { held = hit(event); press(held, true) }, { signal })
  for (const name of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    canvas.addEventListener(name, () => { const code = held; held = null; if (code) setTimeout(() => press(code, false), 60) }, { signal })
  }
  canvas.addEventListener('click', (event) => {
    const code = hit(event)
    if (!code) return
    if (code === 'Enter') setTimeout(submit, 240)
    else if (code === 'Backspace') setMine(mine.slice(0, -1))
    else { const char = charOf(code, language); if (char.trim() || (char && mine)) append(char) }
  }, { signal })
  canvas.addEventListener('pointermove', (event) => { if (!isTouch) canvas.style.cursor = hit(event) ? 'pointer' : 'default' }, { signal })

  resize()
  frame = requestAnimationFrame(tick)
  void loaded.then(() => wait(500)).then(() => { if (alive && !isStill) void film.load() })

  return {
    /** The first call types the headline out; a later language change just swaps it. */
    setCopy(nextLanguage: Language, next: HomeCopy) {
      const first = !copy
      language = nextLanguage
      copy = next
      void typeHeadline(first)
    },
    destroy() {
      alive = false
      job++
      listeners.abort()
      cancelAnimationFrame(frame)
      film.stop()
    },
  }
}

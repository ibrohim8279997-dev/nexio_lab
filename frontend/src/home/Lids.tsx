import { useEffect, useRef, useState } from 'react'
import type { HomeCopy, LidKey } from './content'
import { ASSETS, isStill, isTouch, wait } from './env'

const LIDS: LidKey[] = ['web', 'app', 'crm', 'link', 'desk', 'market']
const LAST_FRAME = 13
const [WIDTH, HEIGHT] = [560, 700]

/** Plays the pre-rendered lid frames towards "open" or "closed" on a canvas. */
function createLidPlayer(canvas: HTMLCanvasElement, name: LidKey) {
  const context = canvas.getContext('2d')!
  const blobs: Array<Promise<Blob | null> | undefined> = []
  let alive = true
  let open = false
  let frame = -1
  let busy = false

  const load = (n: number) => blobs[n] ||= fetch(`${ASSETS}/mini/${name}${String(n).padStart(2, '0')}.webp`)
    .then((response) => response.ok ? response.blob() : Promise.reject(new Error(String(response.status))))
    .catch(() => { blobs[n] = undefined; return null })

  async function show(n: number) {
    const blob = await load(n)
    if (!blob || !alive) return
    const bitmap = await createImageBitmap(blob)
    if (alive) {
      context.clearRect(0, 0, WIDTH, HEIGHT)
      context.drawImage(bitmap, 0, 0, WIDTH, HEIGHT)
      frame = n
    }
    bitmap.close()
  }

  async function play() {
    if (busy) return
    busy = true
    const target = () => open ? LAST_FRAME : 0
    if (isStill) await show(target())
    else while (alive && frame !== target()) {
      const started = performance.now()
      const next = frame < 0 ? 0 : frame + (open ? 1 : -1)
      await show(next)
      if (frame !== next) break
      await wait(Math.max(0, 42 - performance.now() + started))
    }
    busy = false
  }

  return {
    set(value: boolean) { open = value; void play() },
    warm() { if (frame < 0) void show(0); for (let n = 0; n <= LAST_FRAME; n++) void load(n) },
    destroy() { alive = false },
  }
}

function Lid({ name, index, title, text }: { name: LidKey; index: number; title: string; text: string }) {
  const button = useRef<HTMLButtonElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof createLidPlayer> | null>(null)
  const hoveredAt = useRef(-Infinity)
  const touched = useRef(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const current = createLidPlayer(canvas.current!, name)
    player.current = current
    let timer = 0
    const near = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { near.disconnect(); current.warm() }
    }, { rootMargin: '900px' })
    const middle = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > .6)) return
      middle.disconnect()
      timer = window.setTimeout(() => setOpen(true), 300 + index % (innerWidth < 821 ? 2 : 3) * 420)
    }, { threshold: [0, .61] })
    near.observe(button.current!)
    middle.observe(button.current!)
    return () => { near.disconnect(); middle.disconnect(); clearTimeout(timer); current.destroy() }
  }, [name, index])

  useEffect(() => {
    if (!open && !touched.current) return // nothing to play before the first opening
    touched.current = true
    player.current?.set(open)
  }, [open])

  return <button ref={button} type="button" aria-expanded={open}
    onPointerEnter={() => { if (!isTouch) { hoveredAt.current = performance.now(); setOpen(true) } }}
    onClick={() => { if (performance.now() - hoveredAt.current > 700) setOpen((value) => !value) }}>
    <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true"/>
    <h3>{title}</h3>
    <p>{text}</p>
  </button>
}

export function Lids({ items }: { items: HomeCopy['do']['items'] }) {
  return <div className="lids">{LIDS.map((name, index) => <Lid key={name} name={name} index={index} title={items[name][0]} text={items[name][1]}/>)}</div>
}

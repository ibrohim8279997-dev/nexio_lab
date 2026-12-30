import { useEffect, useRef } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { LayoutContext } from '../components/Layout'
import { homeCopy, WORK_LINKS, type ComboKey } from '../home/content'
import { ASSETS, isStill, isTouch } from '../home/env'
import { Lids } from '../home/Lids'
import { RequestForm, type RequestFormHandle } from '../home/RequestForm'
import { mountStage } from '../home/stage'
import { useI18n } from '../i18n'
import '../home/home.css'

const COMBO_NAMES: Record<ComboKey, string> = { n: 'Ctrl N', z: 'Ctrl Z', s: 'Ctrl S', f5: 'F5', f1: 'F1' }

function Stage({ onEnter }: { onEnter: (text: string) => void }) {
  const { language } = useI18n()
  const copy = homeCopy[language]
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const base = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const say = useRef<HTMLDivElement>(null)
  const headline = useRef<HTMLHeadingElement>(null)
  const typed = useRef<HTMLParagraphElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  const under = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof mountStage> | null>(null)
  const enter = useRef(onEnter)
  enter.current = onEnter

  useEffect(() => {
    engine.current = mountStage({
      section: section.current!, stage: stage.current!, base: base.current!, canvas: canvas.current!, say: say.current!,
      headline: headline.current!, typed: typed.current!, foot: foot.current!, under: under.current!,
    }, (text) => enter.current(text))
    return () => { engine.current?.destroy(); engine.current = null }
  }, [])
  useEffect(() => { engine.current?.setCopy(language, homeCopy[language]) }, [language])

  return <section id="top" ref={section}>
    <div className="stage" ref={stage}>
      <picture><source media="(max-aspect-ratio: 18/25)" srcSet={`${ASSETS}/hero/p.webp`}/><img ref={base} className="base" src={`${ASSETS}/hero/l.webp`} alt="" fetchPriority="high"/></picture>
      <canvas ref={canvas} aria-hidden="true"/>
      <div className="say" ref={say}><h1 ref={headline}/><p className="typed" ref={typed} aria-hidden="true" hidden/></div>
      <div className="foot" ref={foot}><p>{copy.sub}</p><p className="hint">{isTouch ? copy.hintTap : copy.hintKeys}</p></div>
      <div className="under" ref={under}>{isStill && <img src={`${ASSETS}/film/l47.webp`} alt=""/>}<h2>{copy.film.h}</h2><p>{copy.film.p}</p></div>
    </div>
  </section>
}

function WorkItem({ className, image, alt, href, copy }: { className: string; image: string; alt: string; href: string; copy: string[] }) {
  const [title, text, link, caption] = copy
  return <article className={className}>
    <figure><img src={image} width="1800" height="1260" loading="lazy" alt={alt}/><figcaption>{caption}</figcaption></figure>
    <div><h3>{title}</h3><p>{text}</p><a href={href} target="_blank" rel="noopener noreferrer">{link}</a></div>
  </article>
}

export function HomePage() {
  const { language } = useI18n()
  const { telegram } = useOutletContext<LayoutContext>()
  const form = useRef<RequestFormHandle>(null)
  const copy = homeCopy[language]

  return <div className={isStill ? 'home still' : 'home'}>
    <Stage onEnter={(text) => form.current?.start(text)}/>
    <section id="do"><div className="top"><h2>{copy.do.h}</h2><p>{copy.do.p}</p></div><Lids items={copy.do.items}/></section>
    <section id="work">
      <h2>{copy.work.h}</h2>
      <WorkItem className="w1" image={`${ASSETS}/work_crm.webp`} alt="Nexio CRM" href={WORK_LINKS.crm} copy={copy.work.crm}/>
      <WorkItem className="w2" image={`${ASSETS}/work_bmg.webp`} alt="BMG" href={WORK_LINKS.bmg} copy={copy.work.bmg}/>
    </section>
    <section id="how"><h2>{copy.how.h}</h2><ol>{copy.how.items.map(([key, title, text]) => <li key={key}><img src={`${ASSETS}/keys/combo_${key}.webp`} width="720" height="446" loading="lazy" alt={COMBO_NAMES[key]}/><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
    <RequestForm ref={form} telegram={telegram}/>
  </div>
}

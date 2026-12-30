import { useEffect, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from 'react'
import { useI18n } from '../i18n'
import { api, ApiError } from '../lib/api'
import { uuid } from '../lib/uuid'
import { homeCopy } from './content'
import { ASSETS, isStill } from './env'

const TYPES = ['website', 'crm_integration', 'custom_crm', 'android', 'windows', 'marketplace', 'other']
const METHODS = ['phone', 'telegram', 'email'] as const
const BUDGETS = ['under_300', '300_500', '500_1000', '1000_3000', '3000_plus', 'not_decided']
const CONTACT_INPUT = {
  phone: { type: 'tel', autoComplete: 'tel', maxLength: 32 },
  telegram: { type: 'text', autoComplete: 'off', maxLength: 64 },
  email: { type: 'email', autoComplete: 'email', maxLength: 190 },
}
const DRAFT_KEY = 'nl-ask'
const TIMEOUT_MS = 40_000

type Method = typeof METHODS[number]
type Note = '' | 'check' | 'fail' | 'many' | 'offline'
type Result = { status: string; reference?: string }

const empty = {
  project_description: '', project_title: '', client_name: '', timeframe: '', phone: '', telegram: '', email: '',
  contact_method: 'phone' as Method, project_type: 'website', estimated_budget: 'not_decided',
}
type Values = typeof empty
type Field = keyof Values

// Same limits as ProjectInquiryController on the server.
const rules: Partial<Record<Field, (value: string) => boolean>> = {
  project_description: (value) => value.length >= 20,
  project_title: (value) => value.length >= 3,
  client_name: (value) => value.length >= 2,
  phone: (value) => /^\+?[0-9\s().-]{7,32}$/.test(value),
  telegram: (value) => /^(https?:\/\/t\.me\/|@)?[A-Za-z0-9_]{4,32}$/.test(value),
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 190,
}
const isValid = (field: Field, value: string) => rules[field]?.(value.trim()) ?? true

interface Draft { v: Values; id: string; sent: string }

function readDraft(): Draft {
  const fresh = { v: empty, id: uuid(), sent: '' }
  try {
    const stored = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null') as Partial<Draft> | null
    return stored ? { v: { ...empty, ...stored.v }, id: stored.id || fresh.id, sent: stored.sent || '' } : fresh
  } catch { return fresh }
}

export interface RequestFormHandle { start: (text: string) => void }

export function RequestForm({ telegram, ref }: { telegram: string; ref?: Ref<RequestFormHandle> }) {
  const { language } = useI18n()
  const go = homeCopy[language].go
  const [initial] = useState(readDraft)
  const [values, setValues] = useState<Values>(initial.v)
  const [errors, setErrors] = useState<Record<string, true>>({})
  const [note, setNote] = useState<Note>('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [invalidAttempt, setInvalidAttempt] = useState(0)
  // The same id is reused on a retry, so the server never stores one request twice.
  const submission = useRef({ id: initial.id, sent: initial.sent })
  const section = useRef<HTMLElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const message = useRef<HTMLTextAreaElement>(null)
  const done = useRef<HTMLDivElement>(null)
  const state = useRef<HTMLDivElement>(null)

  const behavior: ScrollBehavior = isStill ? 'auto' : 'smooth'
  const method = values.contact_method

  function saveDraft(next: Values) {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ v: next, ...submission.current })) } catch { /* private mode */ }
  }

  function change(field: Field, value: string) {
    const next = { ...values, [field]: value }
    const nextErrors = { ...errors }
    if (field === 'contact_method') METHODS.forEach((key) => delete nextErrors[key])
    if (isValid(field, value)) delete nextErrors[field]
    setValues(next)
    setErrors(nextErrors)
    if (!Object.keys(nextErrors).length) setNote('')
    saveDraft(next)
  }

  useImperativeHandle(ref, () => ({
    start(text) {
      if (text) change('project_description', text[0].toUpperCase() + text.slice(1))
      section.current?.scrollIntoView({ behavior })
      if (!window.matchMedia('(hover: none)').matches) setTimeout(() => message.current?.focus({ preventScroll: true }), 900)
    },
  }))

  useEffect(() => {
    if (!invalidAttempt) return
    const block = [...form.current!.querySelectorAll<HTMLElement>('[data-f]')].find((node) => node.lastElementChild?.textContent)
    block?.querySelector<HTMLElement>('textarea, input:not([type=radio])')?.focus({ preventScroll: true })
    block?.scrollIntoView({ block: 'center', behavior })
  }, [invalidAttempt]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!result) return
    section.current?.scrollIntoView({ block: 'start', behavior })
    done.current?.focus({ preventScroll: true })
  }, [result]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (note && note !== 'check') state.current?.scrollIntoView({ block: 'nearest' }) }, [note])

  function reject(fields: string[]) {
    setErrors(Object.fromEntries(fields.map((field) => [field, true as const])))
    setNote('check')
    setInvalidAttempt((count) => count + 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || result) return
    const trap = (event.currentTarget.elements.namedItem('company_website') as HTMLInputElement).value
    const invalid = (['project_description', 'project_title', 'client_name', method] as Field[]).filter((field) => !isValid(field, values[field]))
    // A half-typed contact the visitor has switched away from must not block the request.
    const clean = { ...values }
    for (const key of METHODS) if (key !== method && clean[key].trim() && !isValid(key, clean[key])) clean[key] = ''
    setValues(clean)
    if (invalid.length) { reject(invalid); return }

    const snapshot = JSON.stringify(clean)
    const { id, sent } = submission.current
    submission.current = { id: sent && sent !== snapshot ? uuid() : id, sent: snapshot }
    saveDraft(clean)

    const query = new URLSearchParams(window.location.search)
    const utm = (key: string) => query.get(key)?.slice(0, 120) || undefined
    const orNull = (value: string) => value.trim() || null
    setBusy(true); setNote(''); setErrors({})
    try {
      const { data } = await api<{ data: Result }>('/project-inquiries', {
        method: 'POST',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: {
          ...clean,
          submission_id: submission.current.id,
          client_name: clean.client_name.trim(),
          project_title: clean.project_title.trim(),
          project_description: clean.project_description.trim(),
          phone: orNull(clean.phone), email: orNull(clean.email), telegram: orNull(clean.telegram), timeframe: orNull(clean.timeframe),
          required_functionality: null,
          currency: 'USD',
          company_website: trap,
          source_url: (window.location.origin + window.location.pathname + window.location.search).slice(0, 500),
          utm_source: utm('utm_source'), utm_medium: utm('utm_medium'), utm_campaign: utm('utm_campaign'),
        },
      })
      submission.current = { id: uuid(), sent: '' }
      if (data.status === 'failed') { saveDraft(clean); setNote('fail') } else {
        try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* private mode */ }
        setValues(empty)
        setResult(data)
      }
    } catch (caught) {
      const fields = caught instanceof ApiError && caught.status === 422 ? Object.keys(caught.errors || {}).filter((key) => key in empty) : []
      if (fields.length) reject(fields)
      else setNote(caught instanceof ApiError && caught.status === 429 ? 'many' : navigator.onLine ? 'fail' : 'offline')
    } finally { setBusy(false) }
  }

  const errorText = (field: string) => errors[field] ? go.err[field] || go.err.other : ''
  const contactError = METHODS.find((key) => errors[key])
  const telegramText = [values.project_title, values.project_description, values.timeframe].map((value) => value.trim()).filter(Boolean).join('\n').slice(0, 1500)

  const chips = (field: 'project_type' | 'contact_method' | 'estimated_budget', options: readonly string[], labels: string[]) => <div className="chips">
    {options.map((option, index) => <label key={option}><input type="radio" name={field} value={option} checked={values[field] === option} onChange={() => change(field, option)}/><span>{labels[index]}</span></label>)}
  </div>
  const line = (field: 'project_title' | 'client_name' | 'timeframe', label: string, maxLength: number, autoComplete = 'off') => <div className="f" data-f={field}>
    <label htmlFor={'go-' + field}>{label}</label>
    <input id={'go-' + field} name={field} value={values[field]} maxLength={maxLength} autoComplete={autoComplete} aria-invalid={!!errors[field]} aria-describedby={'go-e-' + field} onChange={(event) => change(field, event.target.value)}/>
    <em id={'go-e-' + field}>{errorText(field)}</em>
  </div>

  if (result) {
    const [title, text] = result.status === 'queued' ? go.queued : go.ok
    return <section id="go" ref={section}><div className="done" ref={done} tabIndex={-1}>
      <h3>{title}</h3>
      <p>{text}{result.reference && `\n${go.ref}: ${result.reference.slice(0, 8).toUpperCase()}`}</p>
      <button type="button" className="again" onClick={() => { setResult(null); setTimeout(() => message.current?.focus()) }}>{go.again}</button>
    </div></section>
  }

  return <section id="go" ref={section}>
    <h2>{go.h}</h2>
    <form id="request-form" ref={form} onSubmit={submit} noValidate>
      <div className="f" data-f="project_description">
        <label htmlFor="go-message">{go.label}</label>
        <textarea id="go-message" ref={message} name="project_description" rows={2} maxLength={5000} placeholder={go.ph} value={values.project_description} aria-invalid={!!errors.project_description} aria-describedby="go-e-description" onChange={(event) => change('project_description', event.target.value)}/>
        <em id="go-e-description">{errorText('project_description')}</em>
      </div>
      <fieldset className="f" data-f="project_type"><legend>{go.type}</legend>{chips('project_type', TYPES, go.types)}<em>{errorText('project_type')}</em></fieldset>
      <div className="two">{line('project_title', go.title, 160)}{line('client_name', go.name, 120, 'name')}</div>
      <fieldset className="f" data-f="contact">
        <legend>{go.method}</legend>
        {chips('contact_method', METHODS, go.methods)}
        <input {...CONTACT_INPUT[method]} name={method} value={values[method]} placeholder={go.phs[METHODS.indexOf(method)]} autoCapitalize="none" spellCheck={false} aria-label={go.methods[METHODS.indexOf(method)]} aria-invalid={!!contactError} aria-describedby="go-e-contact" onChange={(event) => change(method, event.target.value)}/>
        <em id="go-e-contact">{contactError ? errorText(contactError) : ''}</em>
      </fieldset>
      <fieldset className="f" data-f="estimated_budget"><legend>{go.budget}</legend>{chips('estimated_budget', BUDGETS, go.budgets)}<em>{errorText('estimated_budget')}</em></fieldset>
      {line('timeframe', go.time, 100)}
      <input className="trap" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
    </form>
    <div className="send">
      <button className={busy ? 'enter dn' : 'enter'} type="submit" form="request-form" aria-busy={busy}>
        <img src={`${ASSETS}/keys/enter_0.webp`} width="900" height="828" alt=""/>
        <img src={`${ASSETS}/keys/enter_2.webp`} width="900" height="828" alt=""/>
        <b>{busy ? go.sending : go.enter}</b>
      </button>
      <div className="state" ref={state} role="status" aria-live="polite">{note && go[note]}</div>
      <p className="note">{go.note} <a href={telegram + (telegramText ? '?text=' + encodeURIComponent(telegramText) : '')} target="_blank" rel="noopener noreferrer">{go.tg}</a></p>
    </div>
  </section>
}

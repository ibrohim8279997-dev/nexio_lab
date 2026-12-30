import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { api } from '../lib/api'
import { homeCopy, TELEGRAM, WORK_LINKS } from '../home/content'
import { isStill } from '../home/env'
import type { PublicContacts, SiteContent } from '../types'
import { Brand } from './Brand'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useI18n } from '../i18n'

export interface LayoutContext { telegram: string }

const pages = [['/services', 'nav.services'], ['/works', 'nav.works'], ['/team', 'nav.team'], ['/contacts', 'nav.contacts']] as const
const sections = ['do', 'work', 'how'] as const

function telegramName(value?: string) {
  return value?.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '').split(/[/?#]/)[0] || TELEGRAM
}

export function Layout() {
  const { language, t } = useI18n()
  const copy = homeCopy[language]
  const [contacts, setContacts] = useState<PublicContacts & SiteContent>({})
  const { pathname, hash, key } = useLocation()
  const previousPath = useRef<string | null>(null)
  const isHome = pathname === '/'

  useEffect(() => {
    const behavior: ScrollBehavior = previousPath.current === pathname && !isStill ? 'smooth' : 'instant'
    previousPath.current = pathname
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
  }, [pathname, hash, key])

  useEffect(() => {
    api<{ data: PublicContacts | { contacts?: PublicContacts } | null }>('/site')
      .then(({ data }) => setContacts((data && 'contacts' in data ? data.contacts : data as PublicContacts | null) || {}))
      .catch(() => undefined)
  }, [])

  const telegram = telegramName(contacts.telegram)
  const telegramUrl = 'https://t.me/' + telegram

  return <div className="app-shell">
    <header className="site-header">
      <Brand/>
      <nav aria-label={t('a11y.navigation')}>{isHome
        ? sections.map((id) => <Link key={id} to={'/#' + id}>{copy.nav[id]}</Link>)
        : pages.map(([to, label]) => <NavLink key={to} to={to}>{t(label)}</NavLink>)}</nav>
      <LanguageSwitcher/>
      <Link className="button" to="/#go">{copy.write}</Link>
    </header>
    <main id="main-content"><Outlet context={{ telegram: telegramUrl } satisfies LayoutContext}/></main>
    <footer className="site-footer">
      <div><b>Nexio Lab</b><span>{contacts.slogan || 'Future Starts Here'}</span><span>{copy.foot.online}</span><a href={telegramUrl} target="_blank" rel="noopener noreferrer">Telegram @{telegram}</a><a href={WORK_LINKS.crm} target="_blank" rel="noopener noreferrer">{copy.foot.login}</a><span>© {new Date().getFullYear()}</span></div>
      <nav aria-label={t('footer.navigation')}>{pages.map(([to, label]) => <Link key={to} to={to}>{t(label)}</Link>)}<Link to="/admin">{t('footer.team')}</Link>{contacts.phone && <a href={'tel:' + contacts.phone.replace(/[^+\d]/g, '')}>{contacts.phone}</a>}{contacts.email && <a href={'mailto:' + contacts.email}>{contacts.email}</a>}</nav>
    </footer>
  </div>
}

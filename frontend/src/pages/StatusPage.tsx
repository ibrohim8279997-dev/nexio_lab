import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { LanguageSwitcher } from '../components/LanguageSwitcher'
import { useI18n } from '../i18n'

function StatusShell({ eyebrow, title, text, action, onAction }: { eyebrow: string; title: string; text: string; action: string; onAction?: () => void }) {
  const key = <><img src="/nl/v1/img/keys/enter_0.webp" width="900" height="828" alt=""/><span>{action}</span></>
  return <main className="status-page" id="main-content">
    <header className="status-page-header"><Brand/><LanguageSwitcher/></header>
    <section className="status-page-card">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>
      {onAction ? <button className="status-key" type="button" onClick={onAction}>{key}</button> : <Link className="status-key" to="/">{key}</Link>}
    </section>
  </main>
}

export function NotFoundPage() {
  const { t } = useI18n()
  return <StatusShell eyebrow="404" title={t('notFound.title')} text={t('notFound.text')} action={t('notFound.home')}/>
}

export function OfflinePage() {
  const { t } = useI18n()
  return <StatusShell eyebrow={t('offline.eyebrow')} title={t('offline.title')} text={t('offline.text')} action={t('offline.retry')} onAction={() => window.location.reload()}/>
}

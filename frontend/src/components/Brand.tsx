import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'

export function Brand() {
  const { t } = useI18n()
  return <Link to="/" className="brand" aria-label={`Nexio Lab — ${t('notFound.home')}`}><img src="/nl/v1/img/logo-mono.svg" alt="" width="36" height="31"/><b>Nexio Lab</b></Link>
}

import { useI18n, type Language } from '../i18n'

const languages: Language[] = ['ru', 'uz', 'en']

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()
  return <div className="language-switcher" role="group" aria-label={t('a11y.language')}>{languages.map((item) => <button key={item} type="button" aria-pressed={language === item} onClick={() => setLanguage(item)}>{item.toUpperCase()}</button>)}</div>
}

import type { Language } from '../i18n'

export type LidKey = 'web' | 'app' | 'crm' | 'link' | 'desk' | 'market'
export type ComboKey = 'n' | 'z' | 's' | 'f5' | 'f1'
/** [title, text, link label, caption] */
type Work = [string, string, string, string]

export interface HomeCopy {
  nav: { do: string; work: string; how: string }
  write: string
  h1: string[]
  h1m: string[]
  sub: string
  hintKeys: string
  hintTap: string
  film: { h: string; p: string }
  do: { h: string; p: string; items: Record<LidKey, [string, string]> }
  work: { h: string; crm: Work; bmg: Work }
  how: { h: string; items: Array<[ComboKey, string, string]> }
  go: {
    h: string; label: string; ph: string; type: string; types: string[]; title: string; name: string
    method: string; methods: string[]; phs: string[]; budget: string; budgets: string[]; time: string
    enter: string; sending: string; note: string; tg: string; err: Record<string, string>
    check: string; fail: string; many: string; offline: string
    ok: [string, string]; queued: [string, string]; ref: string; again: string
  }
  foot: { online: string; login: string }
  menu: string
}

export const COMPANY = 'Nexio Lab'
export const TELEGRAM = 'nexiolab'
export const WORK_LINKS = { crm: 'https://crm.nexiolab.uz', bmg: 'https://bmgshop.uz' }

/** Home page texts. Edit copy here; `h1m` is the narrower line split used on portrait screens. */
export const homeCopy: Record<Language, HomeCopy> = {
  ru: {
    nav: { do: 'Что делаем', work: 'Работы', how: 'Как работаем' }, write: 'Написать',
    h1: ['Пишем сайты,', 'приложения и CRM.'], h1m: ['Пишем сайты,', 'приложения', 'и CRM.'],
    sub: 'Делаем веб-сервисы, маркетплейсы и программы для телефонов и Windows.',
    hintKeys: 'Клавиатура живая. Напечатайте, что вам нужно, и нажмите Enter.', hintTap: 'Медная клавиша откроет заявку.',
    film: { h: 'За каждой кнопкой чья⁠-⁠то работа.', p: 'Человек нажал и пошёл дальше. А мы сидим под клавишей и следим, чтобы всё сработало.' },
    do: { h: 'Приподнимите крышку', p: 'Под каждой клавишей то, что мы умеем строить.', items: {
      web: ['Сайты и магазины', 'От страницы компании до магазина с оплатой и доставкой.'],
      app: ['Приложения для телефона', 'Android и iOS. Для ваших клиентов или для своих сотрудников.'],
      crm: ['Своя CRM', 'Собираем под то, как у вас уже принято работать.'],
      link: ['Интеграции', 'Соединяем CRM с сайтом, Telegram, почтой и учётом, чтобы никто не переписывал данные руками.'],
      desk: ['Программы для Windows', 'Касса, склад, рабочее место оператора.'],
      market: ['Маркетплейсы', 'Много продавцов, один каталог и одна корзина.'] } },
    work: { h: 'Уже работает', crm: ['Nexio CRM', 'Наша собственная CRM. Клиент, сделка, заказ, проект и счёт лежат в одном месте, поэтому видно, где сейчас деньги и кто следующий должен что-то сделать.', 'Открыть Nexio CRM', 'Пример экрана. Имена и суммы придуманы.'],
      bmg: ['BMG', 'Маркетплейс стройматериалов. Цемент, арматуру и плитку разных продавцов можно сравнить и сложить в одну корзину.', 'Открыть bmgshop.uz', 'Главная страница bmgshop.uz, 30 декабря 2026.'] },
    how: { h: 'Горячие клавиши проекта', items: [
      ['n', 'Начинаем с разговора', 'Вы рассказываете, как всё устроено сейчас и что мешает. Технического задания может и не быть, напишем вместе.'],
      ['z', 'Передумать легко', 'Сначала рисуем экраны. Пока это картинки, менять можно хоть всё.'],
      ['s', 'Пишем и показываем', 'Идём этапами. После каждого присылаем отчёт, и вы сами нажимаете то, что уже готово.'],
      ['f5', 'Запускаем', 'Выкладываем и смотрим, как продукт ведёт себя у настоящих людей на настоящих телефонах.'],
      ['f1', 'Остаёмся на связи', 'После запуска чиним, дорабатываем и отвечаем на вопросы.'] ] },
    go: { h: 'Теперь печатаете вы.', label: 'Что нужно сделать', ph: 'Например: магазин обуви с доставкой по Ташкенту',
      type: 'Что это будет', types: ['Сайт', 'Интеграция с CRM', 'Своя CRM', 'Приложение для Android', 'Программа для Windows', 'Маркетплейс', 'Другое'], title: 'Название проекта', name: 'Ваше имя',
      method: 'Куда ответить', methods: ['Телефон', 'Telegram', 'Email'], phs: ['+998 90 123 45 67', '@username', 'name@mail.uz'],
      budget: 'Бюджет', budgets: ['До $300', '$300–500', '$500–1 000', '$1 000–3 000', 'От $3 000', 'Пока не знаю'], time: 'К какому сроку, если он есть',
      enter: 'Отправить заявку', sending: 'Отправляем', note: 'Заявка попадёт в нашу CRM, и мы свяжемся с вами.', tg: 'Написать в Telegram',
      err: { project_description: 'Расскажите чуть подробнее, хотя бы 20 знаков.', project_title: 'Дайте проекту имя, от 3 знаков.', client_name: 'Напишите, как к вам обращаться.', phone: 'Проверьте номер: нужны цифры, от 7 знаков.', telegram: 'Проверьте имя в Telegram: латиница и цифры, от 4 знаков.', email: 'Проверьте адрес почты.', other: 'Проверьте это поле.' },
      check: 'Заявка не ушла: поправьте отмеченные поля.', fail: 'Заявка не ушла, но текст остался здесь. Нажмите ещё раз или отправьте его в Telegram.', many: 'Слишком много попыток подряд. Текст остался здесь: подождите минуту или отправьте его в Telegram.', offline: 'Нет связи с интернетом. Текст остался здесь, нажмите ещё раз, когда связь появится.',
      ok: ['Заявка у нас.', 'Она уже в CRM. Мы свяжемся с вами.'], queued: ['Заявка сохранена.', 'CRM её ещё не подтвердила. Отправим сами, повторять не нужно.'], ref: 'Номер', again: 'Отправить ещё одну' },
    foot: { online: 'Работаем онлайн', login: 'Вход в Nexio CRM' }, menu: 'Язык' },
  uz: {
    nav: { do: 'Nima qilamiz', work: 'Ishlarimiz', how: 'Qanday ishlaymiz' }, write: 'Yozish',
    h1: ['Sayt, ilova va', 'CRM yozamiz.'], h1m: ['Sayt, ilova', 'va CRM', 'yozamiz.'],
    sub: 'Veb-servislar, marketpleyslar, telefon va Windows uchun dasturlar qilamiz.',
    hintKeys: 'Klaviatura ishlaydi. Sizga nima kerakligini yozing va Enter bosing.', hintTap: 'Mis rangli tugma arizani ochadi.',
    film: { h: 'Har bir tugma ortida kimningdir mehnati bor.', p: 'Odam bosdi va yoʻliga ketdi. Biz esa tugma ostida oʻtirib, hammasi ishlashiga qarab turamiz.' },
    do: { h: 'Qopqogʻini koʻtarib koʻring', p: 'Har bir tugma ostida biz qura oladigan narsa.', items: {
      web: ['Saytlar va doʻkonlar', 'Kompaniya sahifasidan toʻlov va yetkazib berishli doʻkongacha.'],
      app: ['Telefon ilovalari', 'Android va iOS. Mijozlaringiz yoki xodimlaringiz uchun.'],
      crm: ['Oʻz CRM tizimingiz', 'Sizda ish qanday yuritilsa, shunga moslab yigʻamiz.'],
      link: ['Integratsiyalar', 'CRMni sayt, Telegram, pochta va hisob bilan ulaymiz, hech kim maʼlumotni qoʻlda koʻchirmaydi.'],
      desk: ['Windows dasturlari', 'Kassa, ombor, operator ish joyi.'],
      market: ['Marketpleyslar', 'Koʻp sotuvchi, bitta katalog va bitta savat.'] } },
    work: { h: 'Allaqachon ishlayapti', crm: ['Nexio CRM', 'Oʻzimizning CRM. Mijoz, bitim, buyurtma, loyiha va hisob bir joyda, shuning uchun pul qayerda va navbat kimda ekani koʻrinib turadi.', 'Nexio CRMni ochish', 'Ekran namunasi. Ism va summalar oʻylab topilgan.'],
      bmg: ['BMG', 'Qurilish mollari marketpleysi. Turli sotuvchilarning sementi, armaturasi va plitkasini solishtirib, bitta savatga yigʻish mumkin.', 'bmgshop.uz saytini ochish', 'bmgshop.uz bosh sahifasi, 2026-yil 30-dekabr.'] },
    how: { h: 'Loyihaning tezkor tugmalari', items: [
      ['n', 'Suhbatdan boshlaymiz', 'Hozir ish qanday yurishini va nima xalaqit berishini aytasiz. Texnik topshiriq boʻlmasa ham mayli, birga yozamiz.'],
      ['z', 'Fikrdan qaytish oson', 'Avval ekranlarni chizamiz. Ular hali rasm, xohlagan joyini oʻzgartirsa boʻladi.'],
      ['s', 'Yozamiz va koʻrsatamiz', 'Bosqichma-bosqich boramiz. Har biridan keyin hisobot yuboramiz, tayyor joyini oʻzingiz bosib koʻrasiz.'],
      ['f5', 'Ishga tushiramiz', 'Joylaymiz va mahsulot haqiqiy odamlarning telefonida qanday ishlashini kuzatamiz.'],
      ['f1', 'Aloqada qolamiz', 'Ishga tushgach tuzatamiz, yaxshilaymiz va savollarga javob beramiz.'] ] },
    go: { h: 'Endi siz yozasiz.', label: 'Nima qilish kerak', ph: 'Masalan: Toshkent boʻylab yetkazib beradigan poyabzal doʻkoni',
      type: 'Bu nima boʻladi', types: ['Veb-sayt', 'CRM integratsiyasi', 'Oʻz CRM', 'Android ilova', 'Windows dasturi', 'Marketpleys', 'Boshqa'], title: 'Loyiha nomi', name: 'Ismingiz',
      method: 'Qayerga javob beraylik', methods: ['Telefon', 'Telegram', 'Email'], phs: ['+998 90 123 45 67', '@username', 'name@mail.uz'],
      budget: 'Byudjet', budgets: ['$300 gacha', '$300–500', '$500–1 000', '$1 000–3 000', '$3 000 dan', 'Hali bilmayman'], time: 'Qaysi muddatga, agar boʻlsa',
      enter: 'Arizani yuborish', sending: 'Yuborilmoqda', note: 'Ariza CRM tizimimizga tushadi va biz siz bilan bogʻlanamiz.', tg: 'Telegramda yozish',
      err: { project_description: 'Biroz batafsilroq yozing, kamida 20 ta belgi.', project_title: 'Loyihaga nom bering, kamida 3 ta belgi.', client_name: 'Sizga qanday murojaat qilishni yozing.', phone: 'Raqamni tekshiring: kamida 7 ta raqam kerak.', telegram: 'Telegram nomini tekshiring: lotin harflari va raqamlar, kamida 4 ta belgi.', email: 'Email manzilini tekshiring.', other: 'Shu maydonni tekshiring.' },
      check: 'Ariza ketmadi: belgilangan joylarni toʻgʻrilang.', fail: 'Ariza ketmadi, lekin matn shu yerda qoldi. Yana bosing yoki uni Telegramda yuboring.', many: 'Ketma-ket urinishlar juda koʻp. Matn shu yerda qoldi: bir daqiqa kuting yoki uni Telegramda yuboring.', offline: 'Internet aloqasi yoʻq. Matn shu yerda qoldi, aloqa tiklangach yana bosing.',
      ok: ['Ariza bizda.', 'U allaqachon CRMda. Siz bilan bogʻlanamiz.'], queued: ['Ariza saqlandi.', 'CRM hali tasdiqlamadi. Oʻzimiz yuboramiz, takrorlash shart emas.'], ref: 'Raqam', again: 'Yana bitta yuborish' },
    foot: { online: 'Onlayn ishlaymiz', login: 'Nexio CRMga kirish' }, menu: 'Til' },
  en: {
    nav: { do: 'What we build', work: 'Work', how: 'How we work' }, write: 'Write to us',
    h1: ['We write websites,', 'apps and CRMs.'], h1m: ['We write', 'sites, apps', 'and CRMs.'],
    sub: 'Web services, marketplaces, and software for phones and Windows.',
    hintKeys: 'The keyboard is live. Type what you need and press Enter.', hintTap: 'The copper key opens a request.',
    film: { h: 'Someone works behind every button.', p: 'People press it and move on. We sit under the key and make sure it does its job.' },
    do: { h: 'Lift the lid', p: 'Under each key is something we know how to build.', items: {
      web: ['Websites and shops', 'From a company page to a shop with payment and delivery.'],
      app: ['Phone apps', 'Android and iOS, for your customers or your own staff.'],
      crm: ['Your own CRM', 'Built around the way you already work.'],
      link: ['Integrations', 'We connect your CRM to the site, Telegram, mail and accounting, so nobody retypes data.'],
      desk: ['Windows software', 'Till, warehouse, operator desk.'],
      market: ['Marketplaces', 'Many sellers, one catalogue, one basket.'] } },
    work: { h: 'Already running', crm: ['Nexio CRM', 'Our own CRM. Client, deal, order, project and invoice sit in one place, so you can see where the money is and whose turn it is.', 'Open Nexio CRM', 'Sample screen. Names and amounts are made up.'],
      bmg: ['BMG', 'A marketplace for building materials. Compare cement, rebar and tiles from different sellers and put them in one basket.', 'Open bmgshop.uz', 'The bmgshop.uz home page, 30 December 2026.'] },
    how: { h: 'Project shortcuts', items: [
      ['n', 'We start by talking', 'You tell us how things run today and what gets in the way. No written brief is fine, we will write it together.'],
      ['z', 'Changing your mind is easy', 'First we draw the screens. While they are pictures, anything can change.'],
      ['s', 'We write and show', 'We go in stages. After each one you get a report and press what is ready yourself.'],
      ['f5', 'We launch', 'We put it live and watch how it behaves on real phones in real hands.'],
      ['f1', 'We stay in touch', 'After launch we fix, improve and answer questions.'] ] },
    go: { h: 'Your turn to type.', label: 'What do you need', ph: 'For example: a shoe shop with delivery in Tashkent',
      type: 'What will it be', types: ['Website', 'CRM integration', 'Custom CRM', 'Android app', 'Windows app', 'Marketplace', 'Other'], title: 'Project name', name: 'Your name',
      method: 'Where should we reply', methods: ['Phone', 'Telegram', 'Email'], phs: ['+998 90 123 45 67', '@username', 'name@mail.uz'],
      budget: 'Budget', budgets: ['Under $300', '$300–500', '$500–1,000', '$1,000–3,000', '$3,000 and up', 'Not sure yet'], time: 'Deadline, if there is one',
      enter: 'Send the request', sending: 'Sending', note: 'The request goes into our CRM and we get in touch with you.', tg: 'Write on Telegram',
      err: { project_description: 'Tell us a little more, at least 20 characters.', project_title: 'Give the project a name, 3 characters or more.', client_name: 'Tell us what to call you.', phone: 'Check the number: digits only, 7 or more.', telegram: 'Check the Telegram name: Latin letters and digits, 4 or more.', email: 'Check the email address.', other: 'Check this field.' },
      check: 'Not sent yet: please fix the marked fields.', fail: 'The request was not sent, but your text is still here. Press again or send it on Telegram.', many: 'Too many tries in a row. Your text is still here: wait a minute or send it on Telegram.', offline: 'No internet connection. Your text is still here, press again when you are back online.',
      ok: ['We have your request.', 'It is already in our CRM. We will get in touch.'], queued: ['Your request is saved.', 'Our CRM has not confirmed it yet. We will deliver it ourselves, no need to resend.'], ref: 'Number', again: 'Send another one' },
    foot: { online: 'We work online', login: 'Sign in to Nexio CRM' }, menu: 'Language' }
}

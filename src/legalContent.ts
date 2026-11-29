import { legalRequisites } from './analyticsConfig'
import type { Locale } from './content'

export type RuLegalDocSlug = 'privacy' | 'personal-data' | 'cookies'
export type EnLegalDocSlug = 'privacy' | 'cookies'
export type DeLegalDocSlug = 'impressum' | 'privacy' | 'cookies'
export type ZhLegalDocSlug = 'privacy' | 'cookies'
export type LegalDocSlug = 'privacy' | 'personal-data' | 'cookies' | 'impressum'

export type LegalTableData = {
  headers: string[]
  rows: string[][]
}

export type LegalSection = {
  id: string
  num: string
  title: string
  paragraphs: string[]
  bullets?: string[]
  callout?: string
  table?: LegalTableData
}

export type LegalDocumentPayload = {
  slug: LegalDocSlug
  locale: Locale
  badge: string
  title: string
  subtitle: string
  effectiveLabel: string
  effectiveDate: string
  summaryFacts: Array<{ label: string; value: string }>
  relatedDocs: Array<{ to: string; label: string }>
  showCookieControls?: boolean
  sections: LegalSection[]
}

const ruReq = legalRequisites.ru
const enReq = legalRequisites.en
const deReq = legalRequisites.de
const zhReq = legalRequisites.zh

const RU_LEGAL_DOCS: Record<RuLegalDocSlug, LegalDocumentPayload> = {
  privacy: {
    slug: 'privacy',
    locale: 'ru',
    badge: 'Юридический контур РФ · 152-ФЗ',
    title: 'Политика в отношении обработки персональных данных',
    subtitle:
      'Настоящая Политика определяет порядок, правовые основания, цели и условия обработки персональных данных пользователей русскоязычной версии сайта andrewromanov.dev в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».',
    effectiveLabel: 'Действующая редакция от',
    effectiveDate: ruReq.effectiveDate,
    summaryFacts: [
      { label: 'Оператор ПД', value: ruReq.operatorShort },
      { label: 'ИНН / ОГРНИП', value: `${ruReq.inn} / ${ruReq.ogrnip}` },
      { label: 'Локализация баз данных', value: 'Российская Федерация (ч. 5 ст. 18 152-ФЗ)' },
      { label: 'Контакт для обращений и отзыва ПД', value: ruReq.email },
    ],
    relatedDocs: [
      { to: '/ru/personal-data', label: 'Согласие на обработку ПД' },
      { to: '/ru/cookies', label: 'Политика cookie и Яндекс.Метрика' },
    ],
    sections: [
      {
        id: 'general',
        num: '01',
        title: 'Общие положения и сведения об Операторе',
        paragraphs: [
          `1.1. Настоящая Политика в отношении обработки персональных данных (далее — «Политика») разработана во исполнение требований п. 2 ч. 1 и ч. 2 ст. 18.1 Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных» (далее — «Закон о персональных данных») и действует в отношении всей информации, которую Оператор может получить о посетителях русскоязычного раздела сайта ${ruReq.siteUrl} (далее — «Сайт»).`,
          `1.2. Оператором персональных данных является: ${ruReq.operatorFull} (коммерческое обозначение / авторский бренд на Сайте — ${ruReq.brandAlias}), ИНН ${ruReq.inn}, ОГРНИП ${ruReq.ogrnip}, регион деятельности: ${ruReq.countryAndCity}, адрес электронной почты для юридически значимых обращений субъектов персональных данных: ${ruReq.email} (далее — «Оператор»).`,
          '1.3. Оператор ставит важнейшей целью соблюдение прав и свобод человека и гражданина при обработке его персональных данных, в том числе защиты прав на неприкосновенность частной жизни, личную и семейную тайну.',
        ],
      },
      {
        id: 'principles-and-scope',
        num: '02',
        title: 'Принципы и архитектура минимизации данных на Сайте',
        paragraphs: [
          '2.1. Обработка персональных данных осуществляется на законной и справедливой основе и ограничивается достижением конкретных, заранее определённых и законных целей. Не допускается обработка персональных данных, несовместимая с целями сбора.',
          '2.2. Сайт спроектирован по принципу минимизации серверного сбора данных (Privacy by Design):',
        ],
        bullets: [
          'Интерактивный конструктор краткого и полного брифа на странице контактов сохраняет черновик исключительно локально в браузере Пользователя (хранилище localStorage на устройстве Пользователя) и не передаёт введённые данные на внешние серверы в фоновом режиме.',
          'Генерация PDF-спецификации брифа выполняется непосредственно на устройстве Пользователя в оперативной памяти браузера без загрузки данных на сторонний сервер.',
          'Фактическая передача контактных и проектных данных Оператору происходит только по осознанной инициативе Пользователя — при простановке отметки согласия и отправке брифа / сообщения в диалог с Оператором либо на электронную почту Оператора.',
          'Аналитический счётчик «Яндекс.Метрика» заблокирован по умолчанию при первом входе и активируется исключительно после явного согласия Пользователя в баннере управления файлами cookie.',
        ],
      },
      {
        id: 'categories-and-purposes',
        num: '03',
        title: 'Цели обработки, категории субъектов и перечень персональных данных',
        paragraphs: [
          '3.1. Оператор обрабатывает персональные данные строго в рамках следующих раздельных целей (обработка специальных категорий персональных данных и биометрических персональных данных на Сайте не ведётся):',
        ],
        table: {
          headers: ['Цель обработки', 'Категория субъектов', 'Перечень обрабатываемых данных', 'Правовое основание и срок'],
          rows: [
            [
              'Рассмотрение проектного брифа / заявки, обратная связь, подготовка оценки, КП и заключение договора на разработку ПО',
              'Посетители Сайта, потенциальные и действующие заказчики (и их представители)',
              'Имя (ФИО), контакт в Telegram или номер телефона, адрес электронной почты, наименование компании/проекта, должность, город/часовой пояс, сведения из текста брифа',
              'Согласие субъекта ПД (п. 1 ч. 1 ст. 6 152-ФЗ) и преддоговорная работа (п. 5 ч. 1 ст. 6 152-ФЗ). До достижения цели переговоров, исполнения договора либо отзыва согласия (но не более 3 лет с последнего контакта при отсутствии договора).',
            ],
            [
              'Веб-аналитика посещаемости, диагностика работоспособности интерфейса и улучшение структуры Сайта (Яндекс.Метрика)',
              'Посетители Сайта, давшие отдельное согласие на аналитические файлы cookie',
              'Обезличенные технические идентификаторы файлов cookie (_ym_uid, _ym_d и др.), IP-адрес (в техническом протоколе соединения), тип браузера и ОС, разрешение экрана, источник перехода, просмотренные страницы и время сессии',
              'Согласие Пользователя в баннере управления cookie (п. 1 ч. 1 ст. 6 152-ФЗ). До истечения срока жизни cookie (до 12 месяцев) или момента отзыва согласия через настройки cookie на Сайте.',
            ],
          ],
        },
      },
      {
        id: 'localization-and-transfers',
        num: '04',
        title: 'Локализация баз данных в РФ и отсутствие трансграничной передачи в зарубежную аналитику',
        paragraphs: [
          '4.1. Во исполнение ч. 5 ст. 18 Федерального закона № 152-ФЗ при сборе персональных данных граждан Российской Федерации Оператор обеспечивает запись, систематизацию, накопление, хранение, уточнение и извлечение персональных данных с использованием баз данных, находящихся на территории Российской Федерации.',
          '4.2. В русскоязычном контуре Сайта (/ru) иностранные аналитические системы (включая Google Analytics / Google Tag Manager) программно отключены и не загружаются, что исключает несанкционированную трансграничную передачу файлов cookie и IP-адресов пользователей из РФ на серверы за пределами Российской Федерации.',
          '4.3. При наличии явного согласия Пользователя на аналитические файлы cookie обработка технических метрик посещаемости осуществляется с привлечением российского обработчика — ООО «ЯНДЕКС» (ИНН 7736207543, ОГРН 1027700229193, адрес: 119021, Россия, г. Москва, ул. Льва Толстого, д. 16) в рамках сервиса веб-аналитики «Яндекс.Метрика», серверные мощности которого расположены на территории РФ.',
          '4.4. Если Пользователь самостоятельно инициирует переход с Сайта во внешний мессенджер Telegram (по прямой ссылке или кнопке открытия чата), дальнейшая передача сообщений внутри мессенджера регулируется пользовательским соглашением и политикой конфиденциальности самой платформы Telegram, выбранной Пользователем в качестве канала связи.',
        ],
        callout:
          'Оператор не продаёт, не публикует в открытом доступе и не передаёт персональные данные заказчиков рекламным сетям или брокерам данных.',
      },
      {
        id: 'processing-procedure-and-security',
        num: '05',
        title: 'Порядок, способы обработки и меры защиты персональных данных',
        paragraphs: [
          '5.1. Обработка персональных данных осуществляется смешанным способом (с использованием средств автоматизации и без таковых) и включает сбор, запись, систематизацию, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, блокирование, удаление и уничтожение персональных данных.',
          '5.2. В соответствии со ст. 18.1 и ст. 19 Закона о персональных данных Оператор принимает необходимые правовые, организационные и технические меры для защиты персональных данных от неправомерного или случайного доступа, уничтожения, изменения, блокирования, копирования и распространения:',
        ],
        bullets: [
          'шифрование всего трафика Сайта по защищённому протоколу HTTPS / TLS и применение строгих заголовков безопасности браузера (X-Content-Type-Options, Referrer-Policy, Permissions-Policy);',
          'применение двухфакторной аутентификации (2FA) и разграничения прав доступа на всех рабочих устройствах и почтовых/облачных учётных записях Оператора;',
          'блокировка загрузки аналитических скриптов до получения активного согласия Пользователя;',
          'регулярный пересмотр и своевременное удаление неактуальных заявок и переписок по истечении сроков обработки.',
        ],
      },
      {
        id: 'subject-rights',
        num: '06',
        title: 'Права субъекта персональных данных и порядок отзыва согласия',
        paragraphs: [
          '6.1. Субъект персональных данных вправе в любой момент:',
        ],
        bullets: [
          'получить от Оператора сведения, касающиеся обработки его персональных данных (ч. 7 ст. 14 Закона о персональных данных);',
          'потребовать уточнения его персональных данных, их блокирования или уничтожения в случае, если данные являются неполными, устаревшими, неточными, незаконно полученными или не являются необходимыми для заявленной цели обработки;',
          'полностью или частично отозвать ранее данное согласие на обработку персональных данных и (или) отключить аналитические файлы cookie в один клик через окно «Настройки cookie» в нижней части Сайта.',
        ],
      },
      {
        id: 'requests-and-destruction',
        num: '07',
        title: 'Регламент рассмотрения запросов и уничтожения данных',
        paragraphs: [
          `7.1. Для реализации своих прав или отзыва согласия на обработку персональных данных субъект направляет обращение в свободной форме на электронную почту Оператора: ${ruReq.email} с темой письма «Персональные данные / Отзыв согласия» и указанием контактных сведений (email, номер телефона или никнейм), которые ранее передавались Оператору.`,
          '7.2. Оператор рассматривает запрос и предоставляет информацию в течение 10 (десяти) рабочих дней с момента получения обращения (ст. 20 Закона о персональных данных). В случае отзыва согласия Оператор прекращает обработку и обеспечивает уничтожение персональных данных в срок, не превышающий 30 (тридцати) календарных дней с даты поступления отзыва, если иное обязательство по хранению документов (например, первичных учётных документов по уже заключённому договору в силу налогового законодательства РФ) не установлено федеральным законом.',
          '7.3. Актуальная редакция настоящей Политики расположена в свободном и круглосуточном доступе по постоянному адресу: https://andrewromanov.dev/ru/privacy.',
        ],
      },
    ],
  },

  'personal-data': {
    slug: 'personal-data',
    locale: 'ru',
    badge: 'Форма согласия · ст. 9 152-ФЗ',
    title: 'Согласие на обработку персональных данных',
    subtitle:
      'Документ определяет условия предметного, информированного и однозначного согласия пользователя при заполнении и отправке проектного брифа или обращения на сайте andrewromanov.dev.',
    effectiveLabel: 'Действующая редакция от',
    effectiveDate: ruReq.effectiveDate,
    summaryFacts: [
      { label: 'Кому предоставляется согласие', value: ruReq.operatorFull },
      { label: 'ИНН / ОГРНИП Оператора', value: `${ruReq.inn} / ${ruReq.ogrnip}` },
      { label: 'Способ выражения согласия', value: 'Самостоятельная отметка чекбокса в форме Сайта' },
      { label: 'Отзыв согласия в любой момент', value: ruReq.email },
    ],
    relatedDocs: [
      { to: '/ru/privacy', label: 'Политика обработки ПД' },
      { to: '/ru/cookies', label: 'Политика cookie и Яндекс.Метрика' },
    ],
    sections: [
      {
        id: 'declaration',
        num: '01',
        title: 'Суть волеизъявления субъекта персональных данных',
        paragraphs: [
          `Настоящим я (далее — «Субъект персональных данных» / «Пользователь»), действуя свободно, своей волей и в своём интересе, дееспособно, в соответствии со ст. 9 Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных», проставляя отметку («галочку») в чекбоксе согласия под формой краткого или полного проектного брифа на сайте ${ruReq.siteUrl} и нажимая кнопку отправки/формирования обращения, даю конкретное, предметное, информированное, сознательное и однозначное согласие Оператору:`,
          `${ruReq.operatorFull} (ИНН ${ruReq.inn}, ОГРНИП ${ruReq.ogrnip}, регион деятельности: ${ruReq.countryAndCity}, электронная почта: ${ruReq.email}) на обработку моих персональных данных на изложенных ниже условиях.`,
        ],
      },
      {
        id: 'data-scope',
        num: '02',
        title: 'Перечень персональных данных, на обработку которых даётся согласие',
        paragraphs: [
          'Согласие распространяется исключительно на те сведения, которые Пользователь добровольнo указывает в полях краткого или расширенного брифа либо направляет при обращении к Оператору:',
        ],
        bullets: [
          'имя (фамилия, имя, отчество — при указании);',
          'контактный идентификатор в мессенджере Telegram и (или) номер контактного телефона;',
          'адрес рабочей или личной электронной почты (Email);',
          'должность / роль в проекте, наименование компании, бренда или продукта, ссылка на текущий сайт/материалы;',
          'город и часовой пояс для согласования коммуникации;',
          'иные сведения о задаче и проекте, включённые Пользователем в текстовые поля брифа.',
        ],
        callout:
          'Согласие не предполагает и не разрешает обработку биометрических данных или специальных категорий персональных данных (о расовой, национальной принадлежности, политических взглядах, состоянии здоровья и т.п.).',
      },
      {
        id: 'purposes',
        num: '03',
        title: 'Цели обработки персональных данных',
        paragraphs: [
          'Обработка указанных в разделе 02 персональных данных осуществляется строго для следующих целей:',
        ],
        bullets: [
          'изучение проектной задачи (брифа) Пользователя и установление обратной связи по выбранному Пользователем каналу коммуникации;',
          'консультирование по вопросам архитектуры, сроков и стоимости разработки веб-сайта, мобильного приложения или программного обеспечения;',
          'подготовка коммерческого предложения, технического задания, сметы, соглашения о конфиденциальности (NDA) и заключение гражданско-правового договора на разработку ПО.',
        ],
      },
      {
        id: 'actions-and-storage',
        num: '04',
        title: 'Перечень действий с данными и условия локализации',
        paragraphs: [
          '4.1. В рамках настоящего Согласия Оператор вправе совершать следующие действия с персональными данными с использованием средств автоматизации и без их использования: сбор, запись, систематизацию, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, блокирование, удаление и уничтожение.',
          '4.2. Хранение и систематизация персональных данных граждан Российской Федерации осуществляются Оператором на территории Российской Федерации в соответствии с ч. 5 ст. 18 Федерального закона № 152-ФЗ. Передача персональных данных третьим лицам в рекламных или маркетинговых целях не осуществляется.',
          '4.3. Настоящее Согласие не является согласием на распространение персональных данных неопределённому кругу лиц (ст. 10.1 Федерального закона № 152-ФЗ).',
        ],
      },
      {
        id: 'term-and-withdrawal',
        num: '05',
        title: 'Срок действия согласия и порядок его отзыва',
        paragraphs: [
          '5.1. Согласие действует с момента его предоставления до достижения целей обработки (завершения переговоров по заявке либо исполнения заключённого договора), но не более 3 (трёх) лет с момента последнего взаимодействия сторон при отсутствии заключённого договора, либо до момента отзыва Согласия Пользователем — в зависимости от того, какое событие наступит раньше.',
          `5.2. Пользователь вправе отозвать настоящее Согласие в любое время путём направления электронного письма на адрес Оператора ${ruReq.email} с пометкой «Отзыв согласия на обработку персональных данных».`,
          '5.3. После получения отзыва Оператор прекращает обработку и уничтожает персональные данные в срок не более 30 (тридцати) календарных дней, за исключением сведений, обязательное хранение которых предусмотрено налоговым и бухгалтерским законодательством Российской Федерации в рамках уже исполняемого или исполненного договора.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    locale: 'ru',
    badge: 'Файлы cookie и веб-аналитика · РФ',
    title: 'Согласие на использование файлов cookie и сервиса Яндекс.Метрика',
    subtitle:
      'Подробное описание технических данных браузера и аналитических файлов cookie сервиса «Яндекс.Метрика», а также панель мгновенного управления вашим выбором.',
    effectiveLabel: 'Действующая редакция от',
    effectiveDate: ruReq.effectiveDate,
    summaryFacts: [
      { label: 'Оператор Сайта', value: `${ruReq.operatorShort} (ИНН ${ruReq.inn})` },
      { label: 'Аналитический сервис в контуре РФ', value: 'Яндекс.Метрика (ООО «ЯНДЕКС», РФ)' },
      { label: 'Зарубежная аналитика (Google Analytics)', value: 'Отключена в контуре /ru (ч. 5 ст. 18 152-ФЗ)' },
      { label: 'Режим по умолчанию при входе', value: 'Счётчик заблокирован до нажатия «Принять»' },
    ],
    relatedDocs: [
      { to: '/ru/privacy', label: 'Политика обработки ПД' },
      { to: '/ru/personal-data', label: 'Согласие на обработку ПД' },
    ],
    showCookieControls: true,
    sections: [
      {
        id: 'what-are-cookies',
        num: '01',
        title: 'Что такое файлы cookie и локальное хранилище браузера',
        paragraphs: [
          `1.1. Файлы cookie и записи локального хранилища браузера (localStorage) — это небольшие фрагменты технических данных, которые сохраняются браузером на вашем компьютере или смартфоне при посещении сайта ${ruReq.siteUrl}.`,
          '1.2. На Сайте все такие данные строго разделены на две независимые категории: (1) технически необходимые записи, без которых не работает выбранный вами язык и автосохранение черновика брифа на вашем устройстве, и (2) опциональные аналитические файлы cookie сервиса «Яндекс.Метрика», которые включаются исключительно с вашего явного согласия.',
        ],
      },
      {
        id: 'storage-inventory',
        num: '02',
        title: 'Реестр используемых ключей localStorage и файлов cookie',
        paragraphs: [
          '2.1. Полный и прозрачный перечень технических и аналитических идентификаторов, используемых в русскоязычной версии Сайта:',
        ],
        table: {
          headers: ['Идентификатор / Ключ', 'Категория и провайдер', 'Назначение', 'Срок хранения и условие'],
          rows: [
            [
              'portfolio-locale (localStorage)',
              'Технически необходимый · Сайт',
              'Запоминает выбранный язык интерфейса (RU / EN / DE / ZH) для корректной маршрутизации.',
              'Постоянно в браузере (можно очистить в любой момент). Не передаётся на сервер.',
            ],
            [
              'andrewromanov_full_brief_v1 (localStorage)',
              'Технически необходимый · Сайт',
              'Локальное автосохранение черновика брифа на вашем устройстве, чтобы текст не пропал при перезагрузке вкладки.',
              'Хранится только в вашем браузере до нажатия кнопки «Сбросить» в брифе.',
            ],
            [
              'ar-cookie-consent-v1 (localStorage)',
              'Технически необходимый · Сайт',
              'Фиксирует ваш выбор в баннере согласия на аналитические cookie, чтобы не показывать уведомление повторно.',
              'До изменения выбора пользователем в «Настройках cookie».',
            ],
            [
              '_ym_uid, _ym_d, _ym_isad (Cookie)',
              'Аналитический · ООО «ЯНДЕКС» (Яндекс.Метрика, счётчик № 114756654)',
              'Подсчёт уникальных посещений, оценка скорости загрузки страниц, диагностика ошибок и анализ удобности разделов Сайта (Вебвизор отключён).',
              'До 1 года. Загружается СТРОГО после нажатия «Принять аналитику» в баннере.',
            ],
          ],
        },
      },
      {
        id: 'yandex-metrika-consent',
        num: '03',
        title: 'Условия разрешения на сбор аналитики Яндекс.Метрика',
        paragraphs: [
          '3.1. Нажимая кнопку «Принять аналитику» (или активируя переключатель аналитики в окне «Настройки cookie»), Пользователь даёт Оператору (ИП Зубанову Андрею Алексеевичу, ИНН 780454748502) информированное согласие на автоматизированный сбор и обработку технических метрик посещения Сайта посредством веб-сервиса «Яндекс.Метрика», предоставляемого ООО «ЯНДЕКС» (119021, Россия, г. Москва, ул. Льва Толстого, д. 16, ИНН 7736207543).',
          '3.2. В рамках работы «Яндекс.Метрики» обрабатываются технические параметры сессии: файлы cookie, обезличенные идентификаторы браузера, сведения об устройстве и размере экрана, источник перехода, время нахождения на страницах и переходы между разделами. Запись клавиш ввода и содержимого полей форм отключена. Обработка осуществляется в дата-центрах на территории Российской Федерации в соответствии с Условиями использования сервиса Яндекс.Метрика (https://yandex.ru/legal/metrica_termsofuse/).',
          '3.3. Иностранные аналитические платформы (в том числе Google Analytics 4) для посетителей русскоязычного контура (/ru) принудительно заблокированы на уровне кода во исполнение требований ч. 5 ст. 18 Федерального закона № 152-ФЗ о локализации персональных данных.',
        ],
      },
      {
        id: 'manage-or-withdraw',
        num: '04',
        title: 'Как отказаться от аналитики или отозвать согласие',
        paragraphs: [
          '4.1. Отказ от аналитических файлов cookie никак не ограничивает доступ к портфолио, статьям блога, конструктору брифа или скачиванию PDF-спецификации.',
          '4.2. Вы можете изменить решение или отозвать согласие в любой момент одним из трёх способов:',
        ],
        bullets: [
          'нажать кнопку «Управлять настройками cookie» в карточке ниже на этой странице или кнопку «Настройки cookie» в подвале любой страницы Сайта и выбрать «Только необходимые» (существующие аналитические cookie на домене Сайта будут автоматически удалены);',
          'установить официальный блокировщик Яндекс.Метрики для браузера (https://yandex.ru/support/metrica/general/opt-out.html);',
          'запретить сохранение файлов cookie в настройках конфиденциальности вашего браузера (Safari, Chrome, Firefox, Яндекс Браузер, Edge).',
        ],
      },
    ],
  },
}

const EN_LEGAL_DOCS: Record<EnLegalDocSlug, LegalDocumentPayload> = {
  privacy: {
    slug: 'privacy',
    locale: 'en',
    badge: 'International Privacy Notice · GDPR & CCPA',
    title: 'Privacy Policy & Data Protection Notice',
    subtitle:
      'How client inquiries, client-side project briefs, and optional Consent Mode v2 analytics are handled across the international edition of andrewromanov.dev.',
    effectiveLabel: 'Effective date',
    effectiveDate: enReq.effectiveDate,
    summaryFacts: [
      { label: 'Data Controller', value: enReq.controllerFull },
      { label: 'Operating Capacity', value: enReq.controllerStatus },
      { label: 'Contracting Jurisdiction', value: 'Republic of Kazakhstan (International B2B / Individual)' },
      { label: 'Privacy Contact', value: enReq.email },
    ],
    relatedDocs: [
      { to: '/en/cookies', label: 'Cookie & Analytics Policy (Consent Mode v2)' },
    ],
    sections: [
      {
        id: 'controller',
        num: '01',
        title: 'Data Controller & Scope',
        paragraphs: [
          `1.1. This Privacy Policy explains how personal data is collected, used, and safeguarded when you visit ${enReq.siteUrl} (the "Website"), assemble an engineering project brief, or contact me regarding web, WebGL, mobile (Flutter / Swift / Kotlin), or Go backend software development.`,
          `1.2. For the purposes of the EU General Data Protection Regulation (GDPR), the UK GDPR, and applicable international data protection laws, the Data Controller is ${enReq.controllerFull}, acting as an ${enReq.controllerStatus}. International commercial agreements and invoicing are conducted under ${enReq.contractingJurisdiction}. Direct privacy inquiries may be sent at any time to ${enReq.email}.`,
        ],
      },
      {
        id: 'privacy-by-design',
        num: '02',
        title: 'Zero-Backend Brief Architecture (Privacy by Design)',
        paragraphs: [
          '2.1. Unlike conventional agency websites that silently stream every keystroke or form draft to third-party CRM servers, this Website is engineered around strict client-side data minimization:',
        ],
        bullets: [
          'Local-Only Brief Drafts: While you type into the Express Brief or the 10-section Full Project Brief modal, your draft is stored strictly inside your own browser’s localStorage on your device. Nothing is transmitted to any backend server while you edit.',
          'In-Browser PDF Generation: Exporting a Project Brief PDF generates the A4 document locally inside your browser’s memory using client-side TypeScript, with zero server upload.',
          'Intentional Handoff Only: Personal details reach me only when you explicitly check the consent box and send your brief or message via Telegram or direct email.',
          'Consent-Gated Telemetry: Optional Google Analytics 4 measurement runs strictly under Google Consent Mode v2 with all storage signals defaulting to "denied" until you actively opt in.',
        ],
      },
      {
        id: 'data-categories-and-bases',
        num: '03',
        title: 'Categories of Data, Purposes & GDPR Lawful Bases',
        paragraphs: [
          '3.1. Personal data is processed solely for the explicit purposes and legal bases under Article 6(1) GDPR set out below:',
        ],
        table: {
          headers: ['Purpose', 'Data Categories', 'GDPR Lawful Basis', 'Retention Period'],
          rows: [
            [
              'Reviewing project briefs, responding to inquiries, scoping architecture, and preparing proposals, NDAs, or software development contracts',
              'Name, role/title, company or product name, Telegram handle or phone number, work email, city/timezone, and project specifications shared by you',
              'Art. 6(1)(a) Consent & Art. 6(1)(b) Pre-contractual steps at your request',
              'Duration of active project discussions plus up to 24 months for follow-up reference, or statutory tax/accounting retention if a contract is executed (unless erased earlier upon request).',
            ],
            [
              'Optional audience measurement, Core Web Vitals diagnostics, and interface optimization (Google Analytics 4)',
              'Pseudonymous cookie identifiers (_ga), IP-anonymized network metadata, device viewport, browser family, referrer, and page navigation events',
              'Art. 6(1)(a) Explicit Consent via the Cookie Banner (Google Consent Mode v2)',
              'Up to 14 months in GA4 (or immediately terminated and cleared on-device if you withdraw analytics consent).',
            ],
            [
              'Infrastructure delivery, TLS security, and DDoS mitigation',
              'Standard ephemeral HTTP request headers and IP address processed at the CDN edge (Cloudflare / Vercel)',
              'Art. 6(1)(f) Legitimate interest in maintaining a secure, resilient web service',
              'Ephemeral security logs retained briefly by edge infrastructure providers in accordance with their security policies.',
            ],
          ],
        },
      },
      {
        id: 'processors-and-transfers',
        num: '04',
        title: 'Service Providers & International Data Transfers',
        paragraphs: [
          '4.1. I do not sell, rent, or trade personal data, nor do I use cross-site behavioral advertising trackers or data brokers.',
          '4.2. Depending on how you interact with the Website, limited technical processing may involve:',
        ],
        bullets: [
          'Edge Hosting & CDN (Cloudflare, Inc. / Vercel Inc.): Delivers static HTML, CSS, and WebGL assets securely over HTTPS.',
          'Google Analytics 4 (Google Ireland Limited / Google LLC): Activated strictly if you click "Accept Analytics" in the consent banner. International transfers outside the EEA/UK rely on the EU-U.S. Data Privacy Framework and European Commission Standard Contractual Clauses (SCCs), with IP anonymization enabled.',
          'Direct Messaging & Email (Telegram / Email Provider): When you initiate a conversation on Telegram or via email, communications are transmitted under the encryption and privacy terms of the respective communication channel you selected.',
        ],
      },
      {
        id: 'your-rights',
        num: '05',
        title: 'Your Privacy Rights (EEA, UK, Switzerland & US / California)',
        paragraphs: [
          '5.1. Depending on your jurisdiction (including under the GDPR, UK GDPR, Swiss FADP, and the California Consumer Privacy Act / CPRA), you have the right to:',
        ],
        bullets: [
          'Access & Portability: Request a copy of the personal data you have shared with me in a structured, readable format.',
          'Rectification & Erasure ("Right to be Forgotten"): Request correction of inaccurate details or permanent deletion of inquiry records.',
          'Restriction & Objection: Ask to restrict processing or object to processing based on legitimate interests.',
          'Withdraw Consent at Any Time: Toggle off analytics instantly via "Cookie Preferences" in the Website footer, or email me to withdraw inquiry consent without affecting prior lawful processing.',
          'CCPA / CPRA Non-Discrimination: No personal information is "sold" or "shared" for cross-context behavioral advertising.',
        ],
      },
      {
        id: 'contact-and-updates',
        num: '06',
        title: 'Exercising Your Rights & Policy Updates',
        paragraphs: [
          `6.1. To exercise any data protection right or ask questions about this Privacy Policy, email ${enReq.email} with the subject line "Privacy Request". Verifiable requests are answered promptly and no later than within 30 calendar days.`,
          '6.2. If you reside in the EEA or the United Kingdom and believe an issue has not been resolved satisfactorily, you also retain the right to lodge a complaint with your local Data Protection Authority.',
          '6.3. Any material updates to this Privacy Policy will be published on this page with an updated effective date.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    locale: 'en',
    badge: 'ePrivacy & Google Consent Mode v2',
    title: 'Cookie & Analytics Policy',
    subtitle:
      'Transparent breakdown of strictly necessary local browser keys, optional Google Analytics 4 measurement under Google Consent Mode v2, and live preference controls.',
    effectiveLabel: 'Effective date',
    effectiveDate: enReq.effectiveDate,
    summaryFacts: [
      { label: 'Default Consent Mode v2 State', value: 'analytics_storage & ad_storage = denied' },
      { label: 'Advertising / Remarketing Tags', value: 'None (0 ad trackers installed)' },
      { label: 'Optional Analytics Provider', value: 'Google Analytics 4 (IP-anonymized, opt-in only)' },
      { label: 'Preference Control', value: 'Instant 1-click toggle below or in Footer' },
    ],
    relatedDocs: [
      { to: '/en/privacy', label: 'Privacy Policy & Data Protection Notice' },
    ],
    showCookieControls: true,
    sections: [
      {
        id: 'overview',
        num: '01',
        title: 'How Cookies & Browser Storage Work on This Website',
        paragraphs: [
          `1.1. ${enReq.siteUrl} uses minimal client-side storage divided strictly into two categories: (a) Essential Local Storage required for core interface features you actively use on your device, and (b) Optional Analytics Cookies (Google Analytics 4) that remain completely disabled unless you explicitly grant consent.`,
          '1.2. No third-party advertising pixels, social media tracking beacons, or cross-site remarketing cookies are used anywhere on this Website.',
        ],
      },
      {
        id: 'consent-mode-v2',
        num: '02',
        title: 'Google Consent Mode v2 Implementation',
        paragraphs: [
          '2.1. To comply with the EU ePrivacy Directive, GDPR, and Google’s EU User Consent Policy, this Website enforces Google Consent Mode v2 prior to loading any measurement tag:',
        ],
        bullets: [
          'analytics_storage: Defaults to "denied". Switched to "granted" strictly if you click "Accept Analytics" or enable Analytics in Cookie Preferences.',
          'ad_storage, ad_user_data & ad_personalization: Permanently set to "denied" (this Website does not run ad profiling or remarketing).',
          'functionality_storage & security_storage: Set to "granted" solely for strictly necessary client-side preferences (selected language and brief draft persistence in your own browser).',
          'Zero Pre-Consent Network Calls: The Google Analytics script (gtag.js) is not even requested from Google’s servers unless you opt in.',
        ],
      },
      {
        id: 'storage-table',
        num: '03',
        title: 'Complete Cookie & LocalStorage Schedule',
        paragraphs: [
          '3.1. Below is the exact list of local storage keys and optional cookies used on the international Website:',
        ],
        table: {
          headers: ['Key / Cookie Name', 'Category & Provider', 'Purpose', 'Duration & Trigger'],
          rows: [
            [
              'portfolio-locale (localStorage)',
              'Strictly Necessary · First-party',
              'Remembers your chosen interface language (EN / RU / DE / ZH).',
              'Persistent in your browser; never sent to a backend database.',
            ],
            [
              'andrewromanov_full_brief_v1 (localStorage)',
              'Strictly Necessary · First-party',
              'Saves your in-progress Project Brief locally on your device so you do not lose work on refresh.',
              'Remains strictly in your browser until you click "Reset" inside the brief.',
            ],
            [
              'ar-cookie-consent-v1 (localStorage)',
              'Strictly Necessary · First-party',
              'Stores your cookie consent choice so the banner does not reappear on every page view.',
              'Persistent until cleared or updated via Cookie Preferences.',
            ],
            [
              '_ga, _ga_ZCCVS8TZRF (Cookie)',
              'Optional Analytics · Google Analytics 4 (G-ZCCVS8TZRF)',
              'Distinguishes unique sessions anonymously to measure page performance, viewport support, and content relevance.',
              'Up to 14 months (or deleted immediately upon revoking consent). Loaded ONLY after opt-in.',
            ],
          ],
        },
      },
      {
        id: 'managing-preferences',
        num: '04',
        title: 'Managing or Withdrawing Your Consent',
        paragraphs: [
          '4.1. Declining analytics cookies has zero impact on your ability to browse case studies, read engineering articles, assemble a project brief, or export PDF specifications.',
          '4.2. You can review, grant, or withdraw your analytics consent at any moment using the interactive control card directly below on this page, via the "Cookie Preferences" link in the Website footer, or by installing the Google Analytics Opt-out Browser Add-on (https://tools.google.com/dlpage/gaoptout). When you switch to "Essential Only", Consent Mode v2 immediately reverts analytics_storage to "denied" and purges existing _ga cookies on this domain.',
        ],
      },
    ],
  },
}

const DE_LEGAL_DOCS: Record<DeLegalDocSlug, LegalDocumentPayload> = {
  impressum: {
    slug: 'impressum',
    locale: 'de',
    badge: 'Anbieterkennzeichnung · § 5 DDG',
    title: 'Impressum',
    subtitle:
      'Gesetzliche Anbieterkennzeichnung gemäß § 5 Digitale-Dienste-Gesetz (DDG) sowie Angaben gemäß § 18 Abs. 2 Medienstaatsvertrag (MStV) für die deutschsprachige Ausgabe von andrewromanov.dev.',
    effectiveLabel: 'Stand',
    effectiveDate: deReq.effectiveDate,
    summaryFacts: [
      { label: 'Diensteanbieter (§ 5 DDG)', value: 'Andrey Zubanov (Andrew Romanov)' },
      { label: 'Berufsstatus', value: deReq.controllerStatus },
      { label: 'Direktkontakt (E-Mail & Telefon)', value: `${deReq.email} · ${deReq.phone}` },
      {
        label: 'Vertrags- & Abrechnungsjurisdiktion',
        value: 'Republik Kasachstan (Internationales B2B / Mandatsgeschäft)',
      },
    ],
    relatedDocs: [
      { to: '/de/privacy', label: 'Datenschutzerklärung (DSGVO)' },
      { to: '/de/cookies', label: 'Cookie-Richtlinie & Consent Mode v2' },
    ],
    sections: [
      {
        id: 'provider',
        num: '01',
        title: 'Angaben gemäß § 5 DDG (Diensteanbieter)',
        paragraphs: [
          `1.1. Diensteanbieter des Online-Angebots unter ${deReq.siteUrl} ist Andrey Zubanov, im geschäftlichen Verkehr auftretend unter der Marke Andrew Romanov, tätig als ${deReq.controllerStatus} für individuelle Web-Plattformen, 3D-WebGL-Anwendungen, plattformübergreifende Flutter-Applikationen (iOS & Android) sowie Go-Backend-Systeme.`,
          `1.2. Vertrags- und Abrechnungsjurisdiktion für internationale Projekte (DACH-Raum, Europäische Union, Vereinigtes Königreich, Schweiz und weltweit): ${deReq.contractingJurisdiction}. Vollständige ladungsfähige Adressangaben, Steueridentifikationsnummer sowie Bankverbindungsdaten (Freedom Bank) werden vor jedem Vertragsschluss transparent in Angeboten, Geheimhaltungsvereinbarungen (NDA), Werk- bzw. Dienstleistungsverträgen sowie auf sämtlichen Rechnungen ausgewiesen und auf berechtigte Anfrage unverzüglich übermittelt.`,
        ],
      },
      {
        id: 'contact',
        num: '02',
        title: 'Unmittelbare elektronische und telefonische Kontaktaufnahme',
        paragraphs: [
          '2.1. Sie erreichen mich für geschäftliche, technische sowie rechtliche Anfragen jederzeit unmittelbar über folgende Kommunikationswege:',
        ],
        bullets: [
          `E-Mail: ${deReq.email}`,
          `Telefon: ${deReq.phone}`,
          'Direkter Messenger-Kanal (Telegram): https://t.me/Andrew_Romanov_SPB',
          'Reaktionszeit bei rechtlichen oder behördlichen Mitteilungen: in der Regel innerhalb von 24 Stunden an Werktagen.',
        ],
      },
      {
        id: 'editorial-responsibility',
        num: '03',
        title: 'Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV',
        paragraphs: [
          `3.1. Verantwortlich für journalistisch-redaktionell gestaltete Fachbeiträge, Architektur-Analysen und technische Fallstudien im Bereich „Journal“ gemäß § 18 Abs. 2 Medienstaatsvertrag (MStV) ist Andrey Zubanov (Andrew Romanov), erreichbar unter ${deReq.email} sowie telefonisch unter ${deReq.phone}.`,
        ],
      },
      {
        id: 'dispute-resolution',
        num: '04',
        title: 'EU-Streitschlichtung & Verbraucherstreitbeilegung (§ 36 VSBG)',
        paragraphs: [
          '4.1. Das Leistungsangebot auf dieser Website richtet sich vorrangig an gewerbliche Auftraggeber, Unternehmen, Startups, Agenturen und freiberufliche Projektpartner (B2B). Hinweis zum EU-Streitbeilegungsrahmen: Die frühere Europäische Plattform zur Online-Streitbeilegung (OS-Plattform) wurde gemäß Verordnung (EU) 2024/3228 eingestellt.',
          '4.2. Hinweis gemäß § 36 Verbraucherstreitbeilegungsgesetz (VSBG): Ich bin weder bereit noch verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Unabhängig davon bin ich stets bestrebt, etwaige Meinungsverschiedenheiten im direkten Dialog einvernehmlich zu klären.',
        ],
      },
      {
        id: 'liability',
        num: '05',
        title: 'Haftung für eigene Inhalte und externe Querverweise (Links)',
        paragraphs: [
          '5.1. Als Diensteanbieter bin ich nach den allgemeinen gesetzlichen Bestimmungen für eigene Inhalte auf diesen Seiten verantwortlich. Sämtliche technischen Fachartikel und Projektbeschreibungen werden mit größtmöglicher Sorgfalt erstellt, stellen jedoch keine Rechtsberatung dar.',
          '5.2. Dieses Online-Angebot enthält Verknüpfungen zu externen Websites Dritter (insbesondere zu live geschalteten Referenzprojekten, GitHub und LinkedIn), auf deren Inhalte ich keinen Einfluss habe. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar; bei Bekanntwerden von Rechtsverletzungen werden derartige externe Links unverzüglich entfernt.',
        ],
      },
      {
        id: 'copyright',
        num: '06',
        title: 'Urheberrecht und gewerbliche Schutzrechte',
        paragraphs: [
          '6.1. Die durch den Seitenbetreiber selbst erstellten Inhalte, Quelltexte, GLSL-Shader, interaktiven 3D-WebGL-Szenen, Systemarchitektur-Diagramme, Fotografien, Texte und das Designsystem dieser Website unterliegen dem Urheberrecht.',
          '6.2. Jede Vervielfältigung, Bearbeitung, Verbreitung, öffentliche Zugänglichmachung oder sonstige Verwertung außerhalb der engen Grenzen des Urheberrechts bedarf der vorherigen schriftlichen Zustimmung von Andrey Zubanov. Soweit auf dieser Website Marken-, Unternehmens- oder Produktnamen von Referenzkunden genannt werden, liegen sämtliche Marken- und Kennzeichenrechte bei den jeweiligen Rechteinhabern.',
        ],
      },
    ],
  },

  privacy: {
    slug: 'privacy',
    locale: 'de',
    badge: 'Datenschutz · DSGVO, Schweizer DSG & TDDDG',
    title: 'Datenschutzerklärung',
    subtitle:
      'Ausführliche Informationen gemäß Art. 13, 14 DSGVO (sowie dem Schweizer DSG) zur clientseitigen Privacy-by-Design-Architektur, zum Edge-Hosting über Cloudflare und zur optionalen Webanalyse mittels Google Consent Mode v2.',
    effectiveLabel: 'Stand',
    effectiveDate: deReq.effectiveDate,
    summaryFacts: [
      { label: 'Verantwortlicher (Art. 4 Nr. 7 DSGVO)', value: deReq.controllerFull },
      { label: 'Tätigkeitsform', value: deReq.controllerStatus },
      { label: 'Vertrags- & Abrechnungsjurisdiktion', value: 'Republik Kasachstan (Internationales B2B)' },
      { label: 'Datenschutz-Kontakt', value: deReq.email },
    ],
    relatedDocs: [
      { to: '/de/impressum', label: 'Impressum (§ 5 DDG)' },
      { to: '/de/cookies', label: 'Cookie-Richtlinie & Einwilligungsverwaltung' },
    ],
    sections: [
      {
        id: 'controller',
        num: '01',
        title: 'Verantwortlicher und Geltungsbereich',
        paragraphs: [
          `1.1. Diese Datenschutzerklärung informiert Sie über Art, Umfang, Zwecke und Rechtsgrundlagen der Verarbeitung personenbezogener Daten beim Besuch von ${deReq.siteUrl} (nachfolgend „Website“), bei der Nutzung des interaktiven Projektbriefing-Generators sowie bei der Kontaktaufnahme bezüglich Software-, Web-, WebGL- und App-Entwicklung.`,
          `1.2. Verantwortlicher im Sinne von Art. 4 Nr. 7 der Datenschutz-Grundverordnung (DSGVO) sowie des revidierten Schweizer Datenschutzgesetzes (revDSG) ist ${deReq.controllerFull}, tätig als ${deReq.controllerStatus}. Internationale Projektverträge und Abrechnungen erfolgen im Rahmen der ${deReq.contractingJurisdiction}. Datenschutzanfragen richten Sie jederzeit direkt an ${deReq.email} (Telefon: ${deReq.phone}).`,
        ],
      },
      {
        id: 'privacy-by-design',
        num: '02',
        title: 'Privacy-by-Design: Lokale Briefing-Speicherung ohne Server-Übermittlung',
        paragraphs: [
          '2.1. Im Gegensatz zu klassischen Agentur-Websites, die Formulareingaben im Hintergrund an Drittanbieter-CRM-Server übertragen, folgt diese Website konsequent dem Grundsatz der Datenminimierung gemäß Art. 25 DSGVO (Privacy by Design & by Default):',
        ],
        bullets: [
          'Ausschließlich lokale Entwurfsspeicherung (localStorage): Sämtliche Angaben, die Sie im Schnell-Briefing oder im 10-teiligen Voll-Briefing eingeben, verbleiben während der Bearbeitung ausschließlich lokal im Speicher Ihres eigenen Browsers auf Ihrem Endgerät. Es findet keinerlei automatische Hintergrundübertragung an einen Server statt.',
          'Clientseitige PDF-Erzeugung im Browser: Der Export einer A4-Projektbriefing-Spezifikation (PDF) wird vollständig lokal im Arbeitsspeicher Ihres Endgeräts generiert – ohne Server-Upload.',
          'Bewusste Übermittlung nur auf Ihre Initiative: Personenbezogene Kontakt- und Projektdaten erreichen mich erst dann, wenn Sie aktiv das Einwilligungsfeld bestätigen und Ihr Briefing bzw. Ihre Nachricht per E-Mail oder Telegram absenden.',
          'Einwilligungsgebundene Analyse (Consent Mode v2): Optionale Reichweitenmessung über Google Analytics 4 ist standardmäßig deaktiviert („analytics_storage: denied“) und wird ausschließlich nach Ihrer ausdrücklichen Opt-in-Einwilligung geladen.',
        ],
      },
      {
        id: 'purposes-and-legal-bases',
        num: '03',
        title: 'Verarbeitungszwecke, Datenkategorien und Rechtsgrundlagen (Art. 6 Abs. 1 DSGVO)',
        paragraphs: [
          '3.1. Personenbezogene Daten werden ausschließlich zu den nachfolgend aufgeführten, klar abgegrenzten Zwecken auf Grundlage der DSGVO sowie des Telekommunikation-Digitale-Dienste-Datenschutz-Gesetzes (TDDDG) verarbeitet:',
        ],
        table: {
          headers: [
            'Verarbeitungszweck',
            'Kategorien personenbezogener Daten',
            'Rechtsgrundlage (DSGVO / TDDDG)',
            'Speicherdauer',
          ],
          rows: [
            [
              'Prüfung von Projektbriefings, Beantwortung von Anfragen, Architektur-Kalkulation sowie Vorbereitung von Angeboten, NDAs und Entwicklungsverträgen',
              'Name, Rolle/Position, Unternehmens- oder Produktname, geschäftliche E-Mail-Adresse, Telefonnummer oder Telegram-Kennung, Ort/Zeitzone sowie freiwillig mitgeteilte Projektspezifikationen',
              'Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen auf Ihre Anfrage) sowie Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)',
              'Dauer der laufenden Projektgespräche zzgl. bis zu 24 Monate für Anschlussrückfragen; bei Vertragsschluss gemäß gesetzlichen steuer- und handelsrechtlichen Aufbewahrungsfristen (vorbehaltlich früherer Löschung auf Wunsch).',
            ],
            [
              'Optionale Reichweitenmessung, Core-Web-Vitals-Diagnose und Optimierung der Benutzeroberfläche (Google Analytics 4)',
              'Pseudonyme Cookie-Kennungen (_ga), IP-anonymisierte Verbindungsmetadaten, Bildschirmauflösung/Viewport, Browsertyp, Referrer und Seitenaufrufe',
              'Art. 6 Abs. 1 lit. a DSGVO i. V. m. § 25 Abs. 1 TDDDG (ausdrückliche Opt-in-Einwilligung über das Cookie-Banner, Google Consent Mode v2)',
              'Maximal 14 Monate in GA4 bzw. sofortige Beendigung und Löschung der Cookies auf Ihrem Endgerät bei Widerruf Ihrer Einwilligung.',
            ],
            [
              'Sichere Auslieferung der Website, TLS-Verschlüsselung, Fehlerabwehr und Schutz vor DDoS-Angriffen am Edge-Netzwerk',
              'Technisch notwendige HTTP-Anfrage-Header, IP-Adresse, Zeitstempel, aufgerufener Pfad und User-Agent am CDN-Edge-Knoten (Cloudflare)',
              'Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Sicherheit, Stabilität und Funktionsfähigkeit des Online-Angebots) & § 25 Abs. 2 Nr. 2 TDDDG',
              'Kurzzeitige Sicherheits- und Zugriffsprotokolle gemäß den strengen Datenschutz- und Sicherheitsrichtlinien des Edge-Infrastrukturanbieters.',
            ],
          ],
        },
      },
      {
        id: 'hosting-and-analytics',
        num: '04',
        title: 'Hosting & Edge-Auslieferung (Cloudflare), Google Analytics 4 und Drittlandtransfers',
        paragraphs: [
          '4.1. Eine Veräußerung, Vermietung oder Weitergabe Ihrer Daten an Datenbroker oder Werbenetzwerke findet unter keinen Umständen statt. Auf dieser Website kommen keinerlei Werbe- oder Remarketing-Tracker zum Einsatz.',
          '4.2. Im Rahmen des technischen Betriebs und – sofern von Ihnen gewünscht – der direkten Kommunikation oder Analyse werden folgende Dienstleister eingebunden:',
        ],
        bullets: [
          'Hosting & globales Edge-CDN (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA): Dient der verschlüsselten HTTPS/TLS-Auslieferung statischer HTML-, CSS- und WebGL-Inhalte sowie der Abwehr schädlicher Zugriffe. Drittlandübermittlungen stützen sich auf die Zertifizierung von Cloudflare nach dem EU-U.S. Data Privacy Framework (Angemessenheitsbeschluss gemäß Art. 45 DSGVO) sowie ergänzend auf EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).',
          'Optionale Webanalyse mit Google Analytics 4 (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland / Google LLC, USA): Wird ausschließlich geladen, wenn Sie im Cookie-Banner aktiv auf „Analyse akzeptieren“ klicken (Art. 6 Abs. 1 lit. a DSGVO). Die IP-Anonymisierung ist standardmäßig aktiv; Werbefunktionen (ad_storage, ad_user_data, ad_personalization) sind dauerhaft deaktiviert. Etwaige Datenübermittlungen in die USA erfolgen auf Grundlage des EU-U.S. Data Privacy Framework sowie der EU-Standardvertragsklauseln.',
          'Direkte Kommunikationskanäle (E-Mail / Telegram): Wenn Sie eigeninitiativ per E-Mail oder über Telegram Kontakt aufnehmen, richtet sich die Transportverschlüsselung und Plattformverarbeitung nach den Datenschutzbestimmungen des von Ihnen gewählten Kommunikationsdienstes.',
        ],
      },
      {
        id: 'data-subject-rights',
        num: '05',
        title: 'Ihre Betroffenenrechte nach Art. 15–21 DSGVO und Schweizer DSG',
        paragraphs: [
          '5.1. Ihnen stehen gegenüber dem Verantwortlichen hinsichtlich der Sie betreffenden personenbezogenen Daten jederzeit folgende gesetzlichen Rechte zu:',
        ],
        bullets: [
          'Recht auf Auskunft (Art. 15 DSGVO): Sie können eine Bestätigung und Kopie der über Sie verarbeiteten personenbezogenen Daten anfordern.',
          'Recht auf Berichtigung (Art. 16 DSGVO): Sie können die unverzügliche Berichtigung unrichtiger oder Vervollständigung unvollständiger Angaben verlangen.',
          'Recht auf Löschung / „Recht auf Vergessenwerden“ (Art. 17 DSGVO): Sie können die Löschung Ihrer Anfragedaten verlangen, sofern keine gesetzlichen Aufbewahrungspflichten entgegenstehen.',
          'Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO) sowie Recht auf Datenübertragbarkeit in einem strukturierten, gängigen Format (Art. 20 DSGVO).',
          'Widerspruchsrecht (Art. 21 DSGVO): Soweit eine Verarbeitung auf Art. 6 Abs. 1 lit. f DSGVO beruht, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch einlegen.',
          'Jederzeitiger Widerruf von Einwilligungen (Art. 7 Abs. 3 DSGVO): Eine erteilte Analyse-Einwilligung können Sie jederzeit mit einem Klick über „Cookie-Einstellungen“ im Footer widerrufen, ohne dass die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung berührt wird.',
        ],
      },
      {
        id: 'complaints-and-updates',
        num: '06',
        title: 'Ausübung Ihrer Rechte & Beschwerderecht bei einer Aufsichtsbehörde',
        paragraphs: [
          `6.1. Zur Ausübung Ihrer Betroffenenrechte genügt eine formlose E-Mail an ${deReq.email} (Betreff z. B. „DSGVO-Anfrage“). Nachvollziehbare Anfragen werden unverzüglich, spätestens jedoch innerhalb der gesetzlichen Frist von einem Monat (Art. 12 Abs. 3 DSGVO), beantwortet.`,
          '6.2. Unbeschadet eines anderweitigen verwaltungsrechtlichen oder gerichtlichen Rechtsbehelfs haben Sie gemäß Art. 77 DSGVO das Recht auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde – insbesondere in dem Mitgliedstaat Ihres gewöhnlichen Aufenthaltsorts (z. B. einer Landesdatenschutzbehörde in Deutschland, der Österreichischen Datenschutzbehörde DSB oder in der Schweiz beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten EDÖB).',
          '6.3. Diese Datenschutzerklärung wird bei technischen oder rechtlichen Änderungen fortgeschrieben und stets aktuell unter https://andrewromanov.dev/de/privacy bereitgestellt.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    locale: 'de',
    badge: 'TDDDG · ePrivacy & Google Consent Mode v2',
    title: 'Cookie-Richtlinie & Einwilligungsverwaltung',
    subtitle:
      'Vollständige Transparenz über technisch notwendige lokale Speichereinträge (§ 25 Abs. 2 TDDDG), optionale Google-Analytics-4-Cookies (§ 25 Abs. 1 TDDDG) sowie Ihre Live-Steuerung.',
    effectiveLabel: 'Stand',
    effectiveDate: deReq.effectiveDate,
    summaryFacts: [
      { label: 'Standardstatus (Consent Mode v2)', value: 'analytics_storage & ad_storage = denied' },
      { label: 'Werbe- & Remarketing-Tracker', value: 'Keine (0 Werbe-Pixel installiert)' },
      { label: 'Optionale Webanalyse', value: 'Google Analytics 4 (IP-anonymisiert, nur Opt-in)' },
      { label: 'Steuerung & Widerruf', value: 'Sofortiger 1-Klick-Umschalter unten oder im Footer' },
    ],
    relatedDocs: [
      { to: '/de/privacy', label: 'Datenschutzerklärung (DSGVO)' },
      { to: '/de/impressum', label: 'Impressum (§ 5 DDG)' },
    ],
    showCookieControls: true,
    sections: [
      {
        id: 'overview',
        num: '01',
        title: 'Einsatz von lokalem Browser-Speicher und Cookies (§ 25 TDDDG)',
        paragraphs: [
          `1.1. Auf ${deReq.siteUrl} wird strikt zwischen zwei Kategorien clientseitiger Speicherung unterschieden: (a) technisch unbedingt erforderlichen localStorage-Einträgen gemäß § 25 Abs. 2 Nr. 2 TDDDG, die ausschließlich der von Ihnen ausdrücklich gewünschten Bereitstellung der Benutzeroberfläche dienen, und (b) optionalen Analyse-Cookies (Google Analytics 4), die gemäß § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO erst nach Ihrer aktiven Einwilligung gesetzt werden.`,
          '1.2. Es werden keinerlei Drittanbieter-Werbecookies, Social-Media-Tracking-Pixel oder seitenübergreifende Profiling-Technologien eingesetzt.',
        ],
      },
      {
        id: 'consent-mode-v2',
        num: '02',
        title: 'Funktionsweise von Google Consent Mode v2',
        paragraphs: [
          '2.1. Zur Einhaltung der DSGVO, des TDDDG und der EU-Richtlinie zur Einwilligung der Nutzer setzt diese Website Google Consent Mode v2 technisch strikt vor jedem Skriptaufruf um:',
        ],
        bullets: [
          'analytics_storage: Steht standardmäßig auf „denied“ (abgelehnt) und wechselt ausschließlich dann auf „granted“, wenn Sie aktiv „Analyse akzeptieren“ wählen.',
          'ad_storage, ad_user_data & ad_personalization: Bleiben dauerhaft und unveränderlich auf „denied“ gesetzt.',
          'functionality_storage & security_storage: Ausschließlich für technisch notwendige lokale Einstellungen in Ihrem Browser (Sprachwahl und lokale Entwurfssicherung).',
          'Kein Vorab-Laden von Google-Skripten: Ohne Ihre Einwilligung wird das Skript gtag.js überhaupt nicht von den Google-Servern angefordert.',
        ],
      },
      {
        id: 'storage-table',
        num: '03',
        title: 'Übersicht aller Speicher-Einträge (localStorage) und optionalen Cookies',
        paragraphs: [
          '3.1. Nachfolgend finden Sie das vollständige Verzeichnis sämtlicher auf der deutschsprachigen Website verwendeten Schlüssel und Cookies:',
        ],
        table: {
          headers: [
            'Schlüssel / Cookie-Name',
            'Kategorie & Anbieter',
            'Technischer Zweck',
            'Speicherdauer & Bedingung',
          ],
          rows: [
            [
              'portfolio-locale (localStorage)',
              'Technisch notwendig (§ 25 Abs. 2 TDDDG) · Erstpartei',
              'Speichert Ihre gewählte Spracheinstellung (DE / EN / RU / ZH).',
              'Dauerhaft lokal in Ihrem Browser; keinerlei Übertragung an einen Server.',
            ],
            [
              'andrewromanov_full_brief_v1 (localStorage)',
              'Technisch notwendig (§ 25 Abs. 2 TDDDG) · Erstpartei',
              'Sichert Ihren laufenden Projektbriefing-Entwurf lokal auf Ihrem Gerät gegen Datenverlust beim Neuladen.',
              'Verbleibt ausschließlich lokal im Browser bis zum Klick auf „Zurücksetzen“ im Briefing.',
            ],
            [
              'ar-cookie-consent-v1 (localStorage)',
              'Technisch notwendig (§ 25 Abs. 2 TDDDG) · Erstpartei',
              'Dokumentiert Ihre Cookie-Entscheidung lokal, damit das Auswahlbanner nicht bei jedem Seitenwechsel erneut erscheint.',
              'Dauerhaft bis zur Änderung über die „Cookie-Einstellungen“.',
            ],
            [
              '_ga, _ga_ZCCVS8TZRF (Cookie)',
              'Optionale Analyse (§ 25 Abs. 1 TDDDG) · Google Analytics 4 (G-ZCCVS8TZRF)',
              'Pseudonyme Unterscheidung von Sitzungen zur Messung von Ladezeiten, WebGL-Bildraten und Seitenrelevanz (IP-Anonymisierung aktiv).',
              'Bis zu 14 Monate (sofortige Löschung bei Widerruf). Wird NUR nach ausdrücklichem Opt-in gesetzt.',
            ],
          ],
        },
      },
      {
        id: 'managing-preferences',
        num: '04',
        title: 'Einwilligung jederzeit verwalten oder widerrufen',
        paragraphs: [
          '4.1. Die Ablehnung optionaler Analyse-Cookies hat keinerlei Nachteile für die Nutzung des Portfolios, das Lesen technischer Artikel, das Ausfüllen des Projektbriefings oder den lokalen PDF-Export.',
          '4.2. Sie können Ihre Auswahl jederzeit über das interaktive Steuerfeld direkt oberhalb dieses Textes, über die Schaltfläche „Cookie-Einstellungen“ in der Fußzeile jeder Seite oder mittels des offiziellen Browser-Add-ons zur Deaktivierung von Google Analytics (https://tools.google.com/dlpage/gaoptout) ändern. Beim Wechsel auf „Nur notwendige“ setzt Consent Mode v2 den Status sofort auf „denied“ zurück und löscht bestehende _ga-Cookies dieser Domain.',
        ],
      },
    ],
  },
}

const ZH_LEGAL_DOCS: Record<ZhLegalDocSlug, LegalDocumentPayload> = {
  privacy: {
    slug: 'privacy',
    locale: 'zh',
    badge: '国际隐私与数据保护声明 · Privacy Notice',
    title: '隐私政策',
    subtitle:
      '说明 andrewromanov.dev 中文版如何基于“隐私优先（Privacy by Design）”架构处理项目合作咨询、浏览器本地需求简报草稿、Cloudflare 全球边缘安全托管及可选的匿名访问统计。',
    effectiveLabel: '生效日期',
    effectiveDate: zhReq.effectiveDate,
    summaryFacts: [
      { label: '数据控制者', value: zhReq.controllerFull },
      { label: '执业身份', value: zhReq.controllerStatus },
      { label: '合同与结算管辖区', value: '哈萨克斯坦共和国（国际 B2B / 跨境研发合作）' },
      { label: '隐私保护联系邮箱', value: zhReq.email },
    ],
    relatedDocs: [
      { to: '/zh/cookies', label: 'Cookie 与本地存储政策' },
    ],
    sections: [
      {
        id: 'controller',
        num: '01',
        title: '数据控制者信息与适用范围',
        paragraphs: [
          `1.1. 本《隐私政策》旨在清晰说明当您访问 ${zhReq.siteUrl}（以下简称“本站”）、使用交互式项目需求简报生成器，或就定制网站、3D WebGL 交互体验、Flutter 跨平台移动应用（iOS / Android）及 Go 后端系统研发与我联系时，相关个人信息的收集、使用与安全保护方式。`,
          `1.2. 在适用的国际数据保护法规（包括欧盟《通用数据保护条例》GDPR、中国香港《个人资料（私隐）条例》PDPO、新加坡《个人数据保护法》PDPA 及跨境商务隐私准则）框架下，本站的数据控制者为 ${zhReq.controllerFull}，执业身份为${zhReq.controllerStatus}。国际研发合同与发票结算适用${zhReq.contractingJurisdiction}。如有任何隐私或数据相关垂询，可随时发送邮件至 ${zhReq.email}（联系电话：${zhReq.phone}）。`,
        ],
      },
      {
        id: 'privacy-by-design',
        num: '02',
        title: '隐私优先（Privacy by Design）：零后端本地草稿存储机制',
        paragraphs: [
          '2.1. 不同于在后台静默收集表单输入或实时上传草稿至第三方 CRM 系统的传统外包网站，本站从底层工程架构上严格遵循客户端数据最小化原则：',
        ],
        bullets: [
          '纯本地需求简报草稿（localStorage）：您在“快速需求简报”或包含 10 个模块的“完整项目需求书”中填写的所有文字，编辑期间仅保存在您本人设备浏览器的 localStorage 本地存储空间中，绝不会在后台自动上传至任何远程服务器。',
          '浏览器本地内存生成 PDF：当您导出 A4 项目需求规格书（PDF）时，文档完全由前端代码在您设备本地浏览器内存中直接渲染生成，零服务器上传。',
          '仅限您主动发起的沟通传输：唯有当您主动勾选同意复选框，并点击通过电子邮件或 Telegram 发送项目简报/咨询消息时，您的联系方式与项目说明才会真正传达给我本人。',
          '默认关闭的授权式统计：可选的访问统计严格运行于 Google Consent Mode v2 模式下，所有统计与广告存储信号默认均为“拒绝（denied）”，未经您主动点击开启绝不加载。',
        ],
      },
      {
        id: 'purposes-and-bases',
        num: '03',
        title: '信息处理目的、数据类别、合法性基础与保存期限',
        paragraphs: [
          '3.1. 本站仅在以下明确、必要的业务与技术目的范围内处理相关数据，绝不收集任何生物识别或敏感个人隐私数据：',
        ],
        table: {
          headers: ['处理目的', '涉及的信息类别', '合法性基础', '保存期限'],
          rows: [
            [
              '评估项目需求简报、回复技术与商务咨询、制定系统架构与工期报价、签署保密协议（NDA）及软件研发合同',
              '姓名/称呼、职位、公司或品牌名称、工作邮箱、电话号码或 Telegram 账号、所在城市/时区，以及您主动提供的项目需求说明',
              '您的明确授权同意，以及应您的要求开展合同缔结前的必要沟通与评估',
              '项目洽谈期间及沟通结束后最长 24 个月备查；若正式签署研发合同，则按适用财税法规保留必要的合同与结算凭证（您随时可申请提前删除咨询记录）。',
            ],
            [
              '可选的匿名访问统计、Core Web Vitals 性能诊断与界面体验优化（Google Analytics 4）',
              '匿名 Cookie 会话标识符（_ga）、经 IP 匿名化处理的网络元数据、设备视口尺寸、浏览器类型及页面访问路径',
              '您通过 Cookie 提示横幅作出的明确主动授权（Opt-in · Google Consent Mode v2）',
              '最长 14 个月；若您在页面中撤回授权，设备端相关 Cookie 将立即自动清除。',
            ],
            [
              '全球边缘节点内容分发、HTTPS/TLS 加密传输与 DDoS 网络安全防护',
              '标准临时 HTTP 请求头及连接全球边缘 CDN 节点（Cloudflare）时的网络协议地址',
              '保障网站高可用性、传输安全与抵御恶意网络攻击的正当安全利益',
              '由边缘基础设施服务商依照安全合规策略短期滚动留存后自动销毁。',
            ],
          ],
        },
      },
      {
        id: 'cloudflare-and-analytics',
        num: '04',
        title: 'Cloudflare 全球边缘安全托管与可选分析服务说明',
        paragraphs: [
          '4.1. 我绝不会向任何广告联盟、数据经纪商或第三方营销机构出售、出租或交换您的个人信息，本站亦未植入任何跨站行为广告追踪像素。',
          '4.2. 根据您访问与交互方式的不同，涉及的基础技术服务包括：',
        ],
        bullets: [
          'Cloudflare 全球边缘安全托管（Cloudflare, Inc.）：负责通过全站 HTTPS/TLS 加密协议高速分发静态 HTML、CSS 与 3D WebGL 着色器资源，并提供边缘WAF与抗攻击保护。',
          '可选分析统计（Google Analytics 4）：仅在您主动点击“接受分析统计”后加载，强制开启 IP 匿名化，且永久关闭广告画像信号（ad_storage / ad_user_data / ad_personalization 均为 denied）。若您所在的网络环境（如中国内地部分网络）无法连接 googletagmanager.com，统计脚本内置静默容错机制（onerror 安全降级），零报错且丝毫不影响页面浏览与功能体验。',
          '直连沟通渠道（电子邮件 / Telegram）：当您主动发起邮件或 Telegram 会话时，信息传输适用您所选通信服务商自身的加密协议与隐私条款。',
        ],
      },
      {
        id: 'user-rights',
        num: '05',
        title: '您的数据权利与随时撤回授权',
        paragraphs: [
          '5.1. 您对向我提供的个人信息享有充分的知情权与控制权，您可随时行使以下权利：',
        ],
        bullets: [
          '查阅与获取副本权：请求查询我所保存的与您沟通相关的个人信息，并获取可读的结构化副本。',
          '更正与删除权（被遗忘权）：请求更正不准确的信息，或要求永久删除您的历史项目咨询记录。',
          '限制处理与提出异议权：请求限制特定数据处理，或对基于正当利益的处理提出异议。',
          '一键撤回统计授权：随时点击页面底部页脚中的“Cookie 设置”并切换至“仅必要项”，即可立即停用分析统计并清除本地分析 Cookie，且不影响撤回前已开展的合法处理。',
        ],
      },
      {
        id: 'contact-and-updates',
        num: '06',
        title: '权利行使方式与隐私政策更新',
        paragraphs: [
          `6.1. 如需行使上述任何数据保护权利，或对本《隐私政策》有任何疑问，请发送电子邮件至 ${zhReq.email}（邮件主题建议注明“隐私权利申请 / Privacy Request”）。所有经核实的请求均将尽快处理，并在不超过 30 个自然日内予以正式回复。`,
          '6.2. 本《隐私政策》如因技术升级或法规要求发生实质性更新，将在本页面同步发布最新版本及更新后的生效日期。',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    locale: 'zh',
    badge: 'Cookie 与本地存储透明说明 · Consent Mode v2',
    title: 'Cookie 与本地存储政策',
    subtitle:
      '详细列明本站使用的浏览器严格必要本地存储项（localStorage）、可选的 Google Analytics 4 匿名统计机制，并提供实时一键授权开关。',
    effectiveLabel: '生效日期',
    effectiveDate: zhReq.effectiveDate,
    summaryFacts: [
      { label: 'Consent Mode v2 默认状态', value: 'analytics_storage 与 ad_storage 默认拒绝' },
      { label: '广告与跨站再营销标签', value: '无（0 广告追踪器）' },
      { label: '可选统计服务方', value: 'Google Analytics 4（IP 匿名化，仅限主动开启）' },
      { label: '偏好控制方式', value: '可在本页下方控制卡或网站页脚随时一键切换' },
    ],
    relatedDocs: [
      { to: '/zh/privacy', label: '隐私政策' },
    ],
    showCookieControls: true,
    sections: [
      {
        id: 'overview',
        num: '01',
        title: '本站如何使用浏览器本地存储与 Cookie',
        paragraphs: [
          `1.1. ${zhReq.siteUrl} 遵循极简与透明的前端存储原则，严格划分为两类：（a）保障界面核心功能正常运行所必需的浏览器本地存储（localStorage），仅保存在您的终端设备本地；以及（b）可选的匿名访问统计 Cookie（Google Analytics 4），默认处于完全拦截状态，唯有经您明确点击同意后方会启用。`,
          '1.2. 本站任何页面均未接入第三方广告像素、社交媒体追踪信标或跨站行为画像代码。',
        ],
      },
      {
        id: 'consent-mode-v2',
        num: '02',
        title: 'Google Consent Mode v2 与静默网络降级机制',
        paragraphs: [
          '2.1. 为严格遵循国际隐私合规标准，本站在任何统计标签初始化之前即强制执行 Google Consent Mode v2 默认拒绝策略：',
        ],
        bullets: [
          'analytics_storage（分析存储）：默认设为“denied（拒绝）”，仅当您主动点击“接受分析统计”或在偏好设置中开启开关时，才会切换为“granted”。',
          'ad_storage、ad_user_data 与 ad_personalization（广告与画像）：永久锁定为“denied”，绝不用于广告投放或用户画像。',
          '未授权零外部请求：在您明确同意之前，浏览器不会向 Google 服务器发起任何 gtag.js 脚本请求；若在受限网络环境下外部脚本不可达，系统将自动静默忽略网络错误，确保零卡顿、零报错。',
        ],
      },
      {
        id: 'storage-table',
        num: '03',
        title: '本地存储项（localStorage）与可选 Cookie 明细表',
        paragraphs: [
          '3.1. 下表完整列出本站中文版及国际版所使用的全部本地存储键名与可选 Cookie 明细：',
        ],
        table: {
          headers: ['键名 / Cookie 名称', '类别与提供方', '功能用途', '保存期限与触发条件'],
          rows: [
            [
              'portfolio-locale (localStorage)',
              '严格必要项 · 本站前端',
              '记住您选择的界面语言（ZH / EN / DE / RU），确保路由切换一致。',
              '持久保存在您本地浏览器中，绝不上传至任何后端服务器。',
            ],
            [
              'andrewromanov_full_brief_v1 (localStorage)',
              '严格必要项 · 本站前端',
              '在您设备本地自动保存编写中的项目需求简报草稿，防止页面刷新导致内容丢失。',
              '仅保存在本地浏览器内，直至您在简报界面点击“重置”。',
            ],
            [
              'ar-cookie-consent-v1 (localStorage)',
              '严格必要项 · 本站前端',
              '记录您的 Cookie 隐私选择状态，避免每次切换页面重复弹出提示框。',
              '持久保存，直至您在“Cookie 设置”中主动更改或清除浏览器缓存。',
            ],
            [
              '_ga, _ga_ZCCVS8TZRF (Cookie)',
              '可选分析项 · Google Analytics 4 (G-ZCCVS8TZRF)',
              '匿名区分访问会话，用于统计页面加载性能、WebGL 帧率表现与内容阅读热度（已启用 IP 匿名化）。',
              '最长 14 个月（撤回授权时立即在当前域名下自动清除）。仅在您主动点击同意后加载。',
            ],
          ],
        },
      },
      {
        id: 'managing-preferences',
        num: '04',
        title: '如何实时管理或撤回您的统计授权',
        paragraphs: [
          '4.1. 拒绝可选的分析统计 Cookie 不会对您浏览工程案例、阅读技术专栏文章、在线填写项目简报或本地导出 PDF 需求规格书产生任何限制。',
          '4.2. 您可随时通过本页正上方的实时授权管理面板，或点击任意页面底部页脚的“Cookie 设置”按钮一键修改决定。当您切换为“仅必要项”时，系统将立即将 Consent Mode v2 状态回退为“denied”，并自动清理当前域名下已存在的 _ga Cookie。',
        ],
      },
    ],
  },
}

export function getLegalDocument(
  locale: Locale,
  slug: string | undefined,
): LegalDocumentPayload | null {
  if (!slug) return null
  if (locale === 'ru') {
    if (slug === 'privacy' || slug === 'personal-data' || slug === 'cookies') {
      return RU_LEGAL_DOCS[slug]
    }
    return null
  }

  if (locale === 'de') {
    if (slug === 'impressum' || slug === 'privacy' || slug === 'cookies') {
      return DE_LEGAL_DOCS[slug]
    }
    return null
  }

  if (locale === 'zh') {
    if (slug === 'privacy' || slug === 'cookies') {
      return ZH_LEGAL_DOCS[slug]
    }
    return null
  }

  // Strict contour separation: Russian-only `/personal-data` and German-only `/impressum` are NOT exposed on `/en`
  if (slug === 'privacy' || slug === 'cookies') {
    return EN_LEGAL_DOCS[slug]
  }
  return null
}

export function getContourLegalLinks(locale: Locale): Array<{ to: string; label: string }> {
  if (locale === 'ru') {
    return [
      { to: '/ru/privacy', label: 'Политика конфиденциальности' },
      { to: '/ru/personal-data', label: 'Согласие на обработку ПД' },
      { to: '/ru/cookies', label: 'Файлы cookie и Яндекс.Метрика' },
    ]
  }
  if (locale === 'de') {
    return [
      { to: '/de/impressum', label: 'Impressum' },
      { to: '/de/privacy', label: 'Datenschutzerklärung' },
      { to: '/de/cookies', label: 'Cookie-Richtlinie' },
    ]
  }
  if (locale === 'zh') {
    return [
      { to: '/zh/privacy', label: '隐私政策' },
      { to: '/zh/cookies', label: 'Cookie 政策' },
    ]
  }
  return [
    { to: '/en/privacy', label: 'Privacy Policy' },
    { to: '/en/cookies', label: 'Cookie & Analytics Policy' },
  ]
}

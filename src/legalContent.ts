import { legalRequisites } from './analyticsConfig'
import type { Locale } from './content'

export type RuLegalDocSlug = 'privacy' | 'personal-data' | 'cookies'
export type EnLegalDocSlug = 'privacy' | 'cookies'
export type LegalDocSlug = RuLegalDocSlug | EnLegalDocSlug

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
          'Согласие распространяется исключительно на те сведения, которые Пользователь добровольно указывает в полях краткого или расширенного брифа либо направляет при обращении к Оператору:',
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
              'Запоминает выбранный язык интерфейса (RU / EN) для корректной маршрутизации.',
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
              'Remembers your chosen interface language (EN / RU).',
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

  // Strict contour separation: Russian-only `/personal-data` is NOT exposed on `/en`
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
  return [
    { to: '/en/privacy', label: 'Privacy Policy' },
    { to: '/en/cookies', label: 'Cookie & Analytics Policy' },
  ]
}

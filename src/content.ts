import { articlesDe, dictionaryDe, projectsDe } from './contentDe'
import { articlesZh, dictionaryZh, projectsZh } from './contentZh'

export type Locale = 'ru' | 'en' | 'de' | 'zh'
export type LocalizedText = Record<Locale, string>

export const SUPPORTED_LOCALES: readonly Locale[] = ['ru', 'en', 'de', 'zh'] as const

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return value === 'ru' || value === 'en' || value === 'de' || value === 'zh'
}

export const LOCALE_META: Record<
  Locale,
  { code: Locale; short: string; nativeLabel: string; htmlLang: string }
> = {
  ru: { code: 'ru', short: 'RU', nativeLabel: 'Русский', htmlLang: 'ru' },
  en: { code: 'en', short: 'EN', nativeLabel: 'English', htmlLang: 'en' },
  de: { code: 'de', short: 'DE', nativeLabel: 'Deutsch', htmlLang: 'de' },
  zh: { code: 'zh', short: 'ZH', nativeLabel: '中文', htmlLang: 'zh-CN' },
}

export type Project = {
  id: string
  title: string
  url: string
  cover: string
  year: string
  type: LocalizedText
  description: LocalizedText
  services: LocalizedText[]
}

export type ArticleSectionSpec = {
  overline: LocalizedText
  flow?: LocalizedText[]
  metrics?: Array<{ label: LocalizedText; value: LocalizedText }>
}

export type ArticleSectionCode = {
  overline: LocalizedText
  lang: string
  snippet: string
}

export type ArticleSection = {
  title: LocalizedText
  body: LocalizedText
  callout?: LocalizedText
  spec?: ArticleSectionSpec
  code?: ArticleSectionCode
}

export type Article = {
  slug: string
  date: string
  cover?: string
  readTime: LocalizedText
  category: LocalizedText
  title: LocalizedText
  excerpt: LocalizedText
  intro: LocalizedText
  sections: ArticleSection[]
}

export const profile = {
  name: {
    ru: 'Андрей Романов',
    en: 'Andrew Romanov',
    de: 'Andrew Romanov',
    zh: 'Andrew Romanov',
  } satisfies LocalizedText,
  siteUrl: 'https://andrewromanov.dev',
  domain: 'andrewromanov.dev',
  telegram: 'https://t.me/Andrew_Romanov_SPB',
  email: 'andrewhaskov@gmail.com',
  emailHref: 'mailto:andrewhaskov@gmail.com',
  phone: '+7 (939) 938 3874',
  phoneHref: 'tel:+79399383874',
  github: 'https://github.com/andrewcaulaincourt',
  linkedin: 'https://www.linkedin.com/in/andrew-romanov-dev/',
  habr: 'https://habr.com/ru/users/Andrew_Romanov_10/',
  mindflowInstagram: 'https://www.instagram.com/mindflow_app/',
  location: {
    ru: 'Работаю удалённо по всему миру',
    en: 'Remote collaboration worldwide',
    de: 'Weltweite Remote-Zusammenarbeit',
    zh: '面向全球提供远程技术合作',
  } satisfies LocalizedText,
}

export const projects: Project[] = [
  {
    id: 'titov-production',
    title: 'TITOV PRODUCTION',
    url: 'https://titovmusprod.ru/',
    cover: '/titov-production.jpg?v=3',
    year: '2026',
    type: {
      ru: 'Сайт музыкального продюсера',
      en: 'Music producer website',
      de: projectsDe['titov-production'].type,
      zh: projectsZh['titov-production'].type,
    },
    description: {
      ru: 'Многостраничный сайт, который объединяет музыку, видео, фотографии, услуги и личный бренд артиста в одном выразительном digital-пространстве.',
      en: 'A multi-page website bringing music, video, photography, services, and the artist’s personal brand into one expressive digital space.',
      de: projectsDe['titov-production'].description,
      zh: projectsZh['titov-production'].description,
    },
    services: [
      {
        ru: 'Арт-дирекшн',
        en: 'Art direction',
        de: projectsDe['titov-production'].services[0],
        zh: projectsZh['titov-production'].services[0],
      },
      {
        ru: 'UX/UI дизайн',
        en: 'UX/UI design',
        de: projectsDe['titov-production'].services[1],
        zh: projectsZh['titov-production'].services[1],
      },
      {
        ru: 'Frontend-разработка',
        en: 'Frontend development',
        de: projectsDe['titov-production'].services[2],
        zh: projectsZh['titov-production'].services[2],
      },
      {
        ru: 'Интеграции и SEO',
        en: 'Integrations & SEO',
        de: projectsDe['titov-production'].services[3],
        zh: projectsZh['titov-production'].services[3],
      },
    ],
  },
]

export const articles: Article[] = [
  {
    slug: 'titov-production-behind-the-scenes',
    date: '2026-08-14',
    cover: '/titov-production.jpg?v=3',
    readTime: {
      ru: '8 мин',
      en: '8 min',
      de: articlesDe['titov-production-behind-the-scenes'].readTime,
      zh: articlesZh['titov-production-behind-the-scenes'].readTime,
    },
    category: {
      ru: 'Кейс',
      en: 'Case study',
      de: articlesDe['titov-production-behind-the-scenes'].category,
      zh: articlesZh['titov-production-behind-the-scenes'].category,
    },
    title: {
      ru: 'Как собиралась цифровая сцена TITOV PRODUCTION и почему сайт музыканта не должен быть папкой со ссылками',
      en: 'Building the TITOV PRODUCTION digital stage and why an artist’s site shouldn’t be a folder of links',
      de: articlesDe['titov-production-behind-the-scenes'].title,
      zh: articlesZh['titov-production-behind-the-scenes'].title,
    },
    excerpt: {
      ru: 'Разбор живого проекта для музыкального продюсера Сергея Титова: как подружить кастомный аудиоплеер, клипы, концертную фотографию и коммерческие услуги в одном пространстве.',
      en: 'Inside the build for music producer Sergey Titov: uniting custom audio playback, music videos, stage photography, and studio services without visual or technical chaos.',
      de: articlesDe['titov-production-behind-the-scenes'].excerpt,
      zh: articlesZh['titov-production-behind-the-scenes'].excerpt,
    },
    intro: {
      ru: 'У большинства музыкантов и продюсеров в сети одна и та же беда: вместо собственного пространства у них висит унылая страница с пятью кнопками на стриминги. Для слушателя там нет никакого настроения, а для коммерческого заказчика непонятно главное: какого уровня этот человек, что именно он делает в студии и как с ним работать.\n\nКогда мы начинали TITOV PRODUCTION с Сергеем Титовым, задача звучала иначе: собрать полноценную цифровую сцену, где музыка, видео, живой кадр и продюсерские услуги работают как цельное выступление без тормозов на телефоне и лишнего визуального шума.',
      en: 'Most musicians and producers share the same problem online: instead of having their own space, they settle for a generic landing page with five streaming buttons. Listeners get zero atmosphere, and commercial clients cannot tell the producer’s real caliber, studio scope, or how to start working together.\n\nWhen Sergey Titov and I started TITOV PRODUCTION, the goal was different: build an authentic digital stage where music, video, live photography, and production services feel like a single cohesive performance, fast on mobile and free of clutter.',
      de: articlesDe['titov-production-behind-the-scenes'].intro,
      zh: articlesZh['titov-production-behind-the-scenes'].intro,
    },
    sections: [
      {
        title: {
          ru: 'Два разных человека на одном экране',
          en: 'Two different visitors on the same screen',
          de: articlesDe['titov-production-behind-the-scenes'].sections[0].title,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[0].title,
        },
        body: {
          ru: 'Сложность продюсерского сайта в том, что на него приходят две непохожие аудитории. Первая группа включает слушателей, организаторов и артистов, которым важен почерк, энергия и живой звук. Они воспринимают глазами и ушами в первые десять секунд. Вторая состоит из людей с конкретной деловой задачей: заказать аранжировку, сведение, саунд-продакшен под ключ или пригласить в проект. Им нужны чёткие формулировки, понятный перечень услуг и быстрый способ выйти на связь.\n\nЕсли увести сайт в чистый арт-хаус со сложной навигацией, заказчик закроет вкладку, так и не поняв, чем ему здесь помогут. Если сделать сухую корпоративную витрину с прайсом, пропадёт сама музыка, ради которой к продюсеру вообще идут. Поэтому структуру страниц пришлось строить так, чтобы эмоция открывала дверь, но за ней сразу считывался понятный рабочий маршрут.',
          en: 'A music producer’s website has to speak to two very different visitors at once. First are listeners, promoters, and fellow artists looking for signature sound and stage energy, judging with their eyes and ears in the first ten seconds. Second are clients with a concrete job in mind: commissioning an arrangement, mixing, full-track production, or booking a collaboration. They want clear terms, structured services, and direct contact.\n\nLean too far into abstract art-house navigation and paying clients leave confused. Build a dry corporate service grid and you kill the musical pulse people came for in the first place. The page architecture had to let atmosphere open the door, while keeping practical next steps unmistakable right behind it.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[0].body,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[0].body,
        },
        spec: {
          overline: {
            ru: 'Схема маршрутизации двух аудиторий',
            en: 'Dual-audience routing blueprint',
            de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.overline,
            zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.overline,
          },
          flow: [
            {
              ru: 'Сценический вход',
              en: 'Stage Hero',
              de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.flow[0],
              zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.flow[0],
            },
            {
              ru: 'Звук и клипы',
              en: 'Audio & Video',
              de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.flow[1],
              zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.flow[1],
            },
            {
              ru: 'Услуги студии',
              en: 'Studio Scope',
              de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.flow[2],
              zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.flow[2],
            },
            {
              ru: 'Прямой контакт',
              en: 'Direct Inquiry',
              de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.flow[3],
              zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.flow[3],
            },
          ],
          metrics: [
            {
              label: {
                ru: 'Слушатель',
                en: 'Listener',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[0].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[0].label,
              },
              value: {
                ru: 'Атмосфера, релизы, живые кадры',
                en: 'Atmosphere, tracks, stage shots',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[0].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: 'Заказчик',
                en: 'Client',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[1].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[1].label,
              },
              value: {
                ru: 'Спектр работ, примеры, заявка',
                en: 'Services, credits, booking',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[1].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: 'Структура',
                en: 'Topology',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[2].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[2].label,
              },
              value: {
                ru: 'Многостраничная сцена',
                en: 'Multi-page digital stage',
                de: articlesDe['titov-production-behind-the-scenes'].sections[0].spec.metrics[2].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[0].spec.metrics[2].value,
              },
            },
          ],
        },
      },
      {
        title: {
          ru: 'Сценический свет, монохром и красная геометрия',
          en: 'Stage light, monochrome, and red geometry',
          de: articlesDe['titov-production-behind-the-scenes'].sections[1].title,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[1].title,
        },
        body: {
          ru: 'У музыкального проекта всегда пёстрый исходный материал: обложки релизов разных лет, кадры с репетиций, концертные съёмки в разном свете, вертикальные и горизонтальные видео. Если просто выложить всё это на тёмный фон, сайт моментально превратится в лоскутное одеяло.\n\nЧтобы собрать разнородный контент в единый мир, я выстроил строгую визуальную рамку: глубокий графитовый фон `#090a0d`, контрастная монохромная фотография, ощущение контрового сценического прожектора и тонкая красная геометрия в акцентах. Красный цвет здесь работает не как кричащий баннер, а как индикатор записи `REC` на студийном пульте: он подсвечивает активный трек, текущую точку в навигации и ключевое целевое действие.',
          en: 'Every music catalog brings wildly varied raw material: release covers from different years, rehearsal snapshots, concert photos shot under mixed lighting, and videos in different aspect ratios. Drop all of that straight onto a dark page and it immediately looks like a patchwork quilt.\n\nTo pull diverse media into one coherent world, I anchored the art direction around deep `#090a0d` graphite surfaces, high-contrast monochrome photography, theatrical backlighting, and razor-thin red geometry. Red never acts like a loud promo banner here. Instead, it behaves like the `REC` tally light on a studio console, marking active playback, spatial position, and primary actions.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[1].body,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[1].body,
        },
        callout: {
          ru: 'Акцентный цвет работает сильнее всего, когда он подчинён функции: как индикатор записи на студийной консоли, он включается только там, где звучит трек или ждёт действие.',
          en: 'An accent color hits hardest when tied to function: like a studio tally light, it turns on only where audio is playing or an action awaits.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[1].callout,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[1].callout,
        },
      },
      {
        title: {
          ru: 'Как не устроить какофонию из плеера и видео',
          en: 'Keeping audio and video from fighting each other',
          de: articlesDe['titov-production-behind-the-scenes'].sections[2].title,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[2].title,
        },
        body: {
          ru: 'Самая частая инженерная ошибка на сайтах с медиа возникает тогда, когда аудиоплеер, встроенные клипы и тяжёлые галереи живут каждый своей жизнью. Человек включает трек, прокручивает экран ниже, нажимает `Play` на видео, и в наушниках одновременно грохочут две дорожки, пока мобильный браузер задыхается от одновременной подгрузки всех файлов.\n\nВ TITOV PRODUCTION музыку взял на себя кастомный плеер поверх `Web Audio API` с честным контролем состояния. У каждого формата задано своё поведение: треки слушаются непрерывным списком с наглядным прогрессом, видео открываются в собственном сфокусированном сценарии и аккуратно ставят фоновое аудио на паузу, а фотографии грузятся через `loading="lazy"` и в нужных размерах. В итоге страница ощущается лёгкой и отзывчивой даже на обычном мобильном интернете в дороге.',
          en: 'The classic engineering failure on media-heavy sites happens when audio players, embedded videos, and high-res photo galleries ignore each other. A visitor plays a track, scrolls down, taps `Play` on a music video, and suddenly two audio streams collide in their headphones while the mobile browser chokes trying to buffer everything at once.\n\nFor TITOV PRODUCTION, I built a custom `Web Audio API` player with centralized playback state. Each medium respects the others: tracks flow cleanly with responsive scrubbing, starting a video automatically pauses audio playback, and concert photography loads on demand via `loading="lazy"`. The whole site stays snappy even on an average cellular connection.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[2].body,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[2].body,
        },
        spec: {
          overline: {
            ru: 'Архитектура изоляции медиапотоков',
            en: 'Media stream isolation protocol',
            de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.overline,
            zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.overline,
          },
          metrics: [
            {
              label: {
                ru: 'Аудиоядро',
                en: 'Audio Core',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[0].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[0].label,
              },
              value: {
                ru: 'Web Audio API + единый стейт',
                en: 'Web Audio API + single state',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[0].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: 'Конфликт с видео',
                en: 'Video Lock',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[1].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[1].label,
              },
              value: {
                ru: 'Авто-пауза трека при старте клипа',
                en: 'Auto-pause track on video play',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[1].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: 'Фотографии',
                en: 'Photo Stage',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[2].label,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[2].label,
              },
              value: {
                ru: 'Отложенная подгрузка по скроллу',
                en: 'Viewport lazy loading',
                de: articlesDe['titov-production-behind-the-scenes'].sections[2].spec.metrics[2].value,
                zh: articlesZh['titov-production-behind-the-scenes'].sections[2].spec.metrics[2].value,
              },
            },
          ],
        },
        code: {
          overline: {
            ru: 'Координатор взаимной блокировки аудио и видео',
            en: 'Mutual audio / video playback lock',
            de: articlesDe['titov-production-behind-the-scenes'].sections[2].code.overline,
            zh: articlesZh['titov-production-behind-the-scenes'].sections[2].code.overline,
          },
          lang: 'JavaScript · Web Audio',
          snippet: `const mediaBus = { activeAudio: null, activeVideo: null };

export function acquireVideoFocus(videoEl) {
  if (mediaBus.activeAudio && !mediaBus.activeAudio.paused) {
    mediaBus.activeAudio.pause(); // mute track cleanly when a clip starts
  }
  if (mediaBus.activeVideo && mediaBus.activeVideo !== videoEl) {
    mediaBus.activeVideo.pause();
  }
  mediaBus.activeVideo = videoEl;
}`,
        },
      },
      {
        title: {
          ru: 'Два языка и задел под реальную работу',
          en: 'Bilingual from day one and built to work',
          de: articlesDe['titov-production-behind-the-scenes'].sections[3].title,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[3].title,
        },
        body: {
          ru: 'Музыка легко перешагивает границы, поэтому английская версия закладывалась не для галочки и не через автопереводчик поверх свёрстанных блоков. Русские и английские тексты отличаются по длине почти на треть, особенно в названиях услуг, кнопках и технических подписях плеера. Сетка и типографика изначально рассчитывались так, чтобы ни при каком языке заголовки не ломались, а карточки не прыгали по высоте.\n\nПараллельно с визуалом я сразу закрыл всю невидимую рутину: чистое `SEO`, `Open Graph` микроразметку для соцсетей и мессенджеров, аналитику и рабочие формы обратной связи. Потому что хороший кейс заканчивается не красивым скриншотом в портфолио, а моментом, когда живой сайт `titovmusprod.ru` каждый день приводит артисту слушателей и новые проекты.',
          en: 'Music crosses borders naturally, so the English version was engineered into the layout rather than bolted on with machine translation. Russian and English strings often differ in length by thirty percent, especially on buttons, studio service descriptions, and player controls. Every grid cell and typographic scale was sized upfront so switching languages never wraps headlines awkwardly or breaks card alignment.\n\nAlongside the visuals, I wired all the unglamorous production essentials: clean technical `SEO`, `Open Graph` previews for messengers, analytics, and reliable inquiry forms. A real case study does not end at a pretty portfolio screenshot; it succeeds when the live `titovmusprod.ru` domain brings listeners and studio bookings week after week.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[3].body,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[3].body,
        },
        callout: {
          ru: 'Хороший коммерческий релиз заканчивается не скриншотом для портфолио, а настроенной индексацией, чистыми превью ссылок в Telegram и стабильным потоком заявок.',
          en: 'A real production launch does not end at a portfolio screenshot; it ends with clean indexing, crisp Telegram link previews, and reliable daily inquiries.',
          de: articlesDe['titov-production-behind-the-scenes'].sections[3].callout,
          zh: articlesZh['titov-production-behind-the-scenes'].sections[3].callout,
        },
      },
    ],
  },
  {
    slug: 'head-line-and-direct-work',
    date: '2026-07-22',
    cover: '/head-line.jpg?v=2',
    readTime: {
      ru: '7 мин',
      en: '7 min',
      de: articlesDe['head-line-and-direct-work'].readTime,
      zh: articlesZh['head-line-and-direct-work'].readTime,
    },
    category: {
      ru: 'Кейс',
      en: 'Case study',
      de: articlesDe['head-line-and-direct-work'].category,
      zh: articlesZh['head-line-and-direct-work'].category,
    },
    title: {
      ru: 'Записаться за тридцать секунд: чему меня научил запуск HEAD LINE и работа без «испорченного телефона»',
      en: 'Booked in thirty seconds: lessons from launching HEAD LINE without agency telephone games',
      de: articlesDe['head-line-and-direct-work'].title,
      zh: articlesZh['head-line-and-direct-work'].title,
    },
    excerpt: {
      ru: 'Почему сервисному бизнесу вредит лишний креатив, как встроить живое видео без потери скорости на смартфоне и зачем объединять дизайн и код в одних руках.',
      en: 'Why over-designed mazes hurt local service businesses, how to ship live hero video without hurting mobile speed, and what changes when one engineer owns design and code.',
      de: articlesDe['head-line-and-direct-work'].excerpt,
      zh: articlesZh['head-line-and-direct-work'].excerpt,
    },
    intro: {
      ru: 'Веб-платформа петербургского барбершопа HEAD LINE стала моим первым коммерческим проектом, который я провёл целиком в одних руках, от первого разговора с владельцем до выкладки на боевой домен. До этого я почти год работал project-менеджером внутри IT-команды и каждый день наблюдал, как хорошие идеи теряют половину смысла по дороге от брифа к вёрстке.\n\nНа задаче локального сервисного бизнеса очень быстро слетает вся дизайнерская шелуха. Здесь нельзя спрятаться за абстрактными спецэффектами: человек открыл сайт на улице со смартфона и либо за полминуты понял цены, проникся местом и записался к мастеру, либо ушёл на карты искать ближайших конкурентов.',
      en: 'The web platform for Saint Petersburg barbershop HEAD LINE was my first solo full-cycle commercial launch, taken from initial owner conversation all the way to the live domain in one pair of hands. Before that, I spent nearly a year as a project manager inside an IT team watching good ideas lose half their clarity along the handoff chain from brief to frontend.\n\nLocal service businesses strip away design vanity fast. You cannot hide behind abstract visual tricks: a customer opens the site on their phone while walking down the street, and within thirty seconds they either feel the vibe, see honest pricing, and book a chair, or bounce back to the map.',
      de: articlesDe['head-line-and-direct-work'].intro,
      zh: articlesZh['head-line-and-direct-work'].intro,
    },
    sections: [
      {
        title: {
          ru: 'Чего на самом деле ждёт человек со смартфоном в руке',
          en: 'What someone holding a phone on the street actually wants',
          de: articlesDe['head-line-and-direct-work'].sections[0].title,
          zh: articlesZh['head-line-and-direct-work'].sections[0].title,
        },
        body: {
          ru: 'В локальных услугах до восьмидесяти процентов трафика идёт с телефонов. Когда я разбирал сайты других барбершопов и студий, везде всплывали одни и те же грабли: пафосные манифесты про «мужскую философию» на три экрана, спрятанный в `PDF` прайс-лист и кнопка записи, которая внезапно выбрасывает человека на чужеродную белую страницу внешней `CRM`.\n\nДля HEAD LINE мы перевернули приоритеты. Вся архитектура подчинилась четырём простым вопросам клиента: какая здесь атмосфера, сколько реально стоит стрижка, кто именно будет меня стричь и как выбрать свободное окно без звонка администратору. Каталог услуг, карточки мастеров с живыми работами, отзывы и карта выстроились в прямую, честную линию под большой палец одной руки.',
          en: 'In local service businesses, roughly eighty percent of visitors arrive on mobile. Auditing competing barbershop sites revealed the same frustrating habits everywhere: three screens of pompous slogans about “masculine philosophy,” pricing buried inside a downloadable `PDF`, and a booking button that abruptly dumps you onto a jarring white third-party `CRM` widget.\n\nFor HEAD LINE, we flipped the hierarchy around four real customer questions: what does the space feel like, what will a haircut actually cost me, who is holding the scissors, and how do I grab an open slot without calling reception? Services, barber portfolios, reviews, and location fall into a natural thumb-friendly flow.',
          de: articlesDe['head-line-and-direct-work'].sections[0].body,
          zh: articlesZh['head-line-and-direct-work'].sections[0].body,
        },
        spec: {
          overline: {
            ru: 'Мобильный маршрут гостя за 30 секунд',
            en: '30-second mobile customer flow',
            de: articlesDe['head-line-and-direct-work'].sections[0].spec.overline,
            zh: articlesZh['head-line-and-direct-work'].sections[0].spec.overline,
          },
          flow: [
            {
              ru: 'Атмосфера зала',
              en: 'Live Shop Vibe',
              de: articlesDe['head-line-and-direct-work'].sections[0].spec.flow[0],
              zh: articlesZh['head-line-and-direct-work'].sections[0].spec.flow[0],
            },
            {
              ru: 'Честный прайс',
              en: 'Clear Pricing',
              de: articlesDe['head-line-and-direct-work'].sections[0].spec.flow[1],
              zh: articlesZh['head-line-and-direct-work'].sections[0].spec.flow[1],
            },
            {
              ru: 'Выбор мастера',
              en: 'Barber Portfolio',
              de: articlesDe['head-line-and-direct-work'].sections[0].spec.flow[2],
              zh: articlesZh['head-line-and-direct-work'].sections[0].spec.flow[2],
            },
            {
              ru: 'Онлайн-слот 24/7',
              en: 'Instant Slot',
              de: articlesDe['head-line-and-direct-work'].sections[0].spec.flow[3],
              zh: articlesZh['head-line-and-direct-work'].sections[0].spec.flow[3],
            },
          ],
        },
      },
      {
        title: {
          ru: 'Живая атмосфера зала без тяжёлого ожидания',
          en: 'Live barbershop atmosphere without slow mobile loads',
          de: articlesDe['head-line-and-direct-work'].sections[1].title,
          zh: articlesZh['head-line-and-direct-work'].sections[1].title,
        },
        body: {
          ru: 'Передать характер хорошего барбершопа одними стоковыми иконками невозможно: нужно сразу показать свет, интерьер, детали и живую работу мастеров. Поэтому на первом экране появилось потоковое `MP4` видео прямо из зала. Но с фоновым видео есть тонкая грань: стоит ошибиться с битрейтом и загрузкой, как первый экран превращается в чёрный прямоугольник на пять секунд.\n\nМы подготовили лёгкий видеопоток без лишней звуковой дорожки, подобрали точный кадр-постер первого мгновения и настроили `preload="metadata"` так, чтобы текст и кнопка онлайн-записи становились интерактивными мгновенно, ещё до старта первого кадра. Визуальная атмосфера работает на доверие, но ни на долю секунды не задерживает того, кто зашёл просто записаться в два клика.',
          en: 'You cannot communicate the feel of a great barbershop with stock scissors icons; people trust real lighting, real chairs, and real craft in motion. Putting looping `MP4` footage from the shop floor into the hero solved that immediately, yet hero video carries a classic trap: encode it poorly and mobile users stare at an empty black box for five seconds.\n\nWe compressed a clean muted stream, matched it with an instant first-frame poster, and tuned `preload="metadata"` so typography and the booking CTA become interactive immediately. The video builds instant trust without penalizing repeat clients who just want to book in two taps.',
          de: articlesDe['head-line-and-direct-work'].sections[1].body,
          zh: articlesZh['head-line-and-direct-work'].sections[1].body,
        },
        spec: {
          overline: {
            ru: 'Параметры первого экрана на мобильной сети',
            en: 'Hero media budget over mobile LTE',
            de: articlesDe['head-line-and-direct-work'].sections[1].spec.overline,
            zh: articlesZh['head-line-and-direct-work'].sections[1].spec.overline,
          },
          metrics: [
            {
              label: {
                ru: 'Видеопоток',
                en: 'Video Stream',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[0].label,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[0].label,
              },
              value: {
                ru: 'Сжатый MP4 без аудиодорожки',
                en: 'Muted optimized MP4 loop',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[0].value,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: 'Первый кадр',
                en: 'First Paint',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[1].label,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[1].label,
              },
              value: {
                ru: 'Мгновенный постер + preload metadata',
                en: 'Instant poster + metadata preload',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[1].value,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: 'Целевая кнопка',
                en: 'Primary CTA',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[2].label,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[2].label,
              },
              value: {
                ru: 'Доступна до загрузки видео',
                en: 'Interactive before video buffers',
                de: articlesDe['head-line-and-direct-work'].sections[1].spec.metrics[2].value,
                zh: articlesZh['head-line-and-direct-work'].sections[1].spec.metrics[2].value,
              },
            },
          ],
        },
        code: {
          overline: {
            ru: 'Неблокирующий первый экран с фоновым MP4',
            en: 'Non-blocking mobile hero video markup',
            de: articlesDe['head-line-and-direct-work'].sections[1].code.overline,
            zh: articlesZh['head-line-and-direct-work'].sections[1].code.overline,
          },
          lang: 'HTML5 · Media Budget',
          snippet: `<video
  class="hero-stage-video"
  autoplay muted loop playsinline
  preload="metadata"
  poster="/head-line-preview.jpg"
>
  <source src="/head-line-preview.mp4" type="video/mp4" />
</video>`,
        },
      },
      {
        title: {
          ru: 'Где ломается цепочка из менеджера, дизайнера и верстальщика',
          en: 'Where the manager-to-designer-to-developer chain breaks',
          de: articlesDe['head-line-and-direct-work'].sections[2].title,
          zh: articlesZh['head-line-and-direct-work'].sections[2].title,
        },
        body: {
          ru: 'Год работы project-менеджером в Black Mesa IT дал мне редкую возможность увидеть внутреннюю кухню командной разработки без иллюзий. В классической цепочке заказчик рассказывает задачу менеджеру, менеджер пересказывает её в ТЗ дизайнеру, дизайнер рисует идеальные статичные картинки в `Figma`, а потом разработчик смотрит на них и говорит: «На планшете это разъедется, а вот этот блок с базой так не дружит».\n\nНа каждом стыке теряются нюансы, растут согласования, а крайним оказывается бюджет или здравый смысл продукта. Когда один инженер ведёт и структуру, и визуальную систему, и код, этого разрыва просто не существует. Рисуя сетку прайса или карточку мастера, я уже в голове вижу `CSS Grid`, состояния загрузки, поведение на узком экране `iPhone SE` и то, как сюда ляжет скрипт онлайн-записи.',
          en: 'Spending a year as a project manager at Black Mesa IT gave me an unfiltered view of agency production pipelines. In a traditional relay, the business owner explains their goal to an account manager, the manager translates it into a spec for a designer, the designer draws idealized static frames in `Figma`, and finally a developer looks at them and says, “This breaks on tablets and fights how the booking widget works.”\n\nNuance evaporates at every handoff while timelines stretch. When one engineer owns product structure, visual design, and production code together, that gap disappears. While sketching the service table or barber cards, I am already accounting for `CSS Grid` behavior, narrow `iPhone SE` viewports, loading states, and widget integration.',
          de: articlesDe['head-line-and-direct-work'].sections[2].body,
          zh: articlesZh['head-line-and-direct-work'].sections[2].body,
        },
        callout: {
          ru: 'Когда дизайн и код создаются в одних руках, макет изначально строится по законам реального браузера, а не как статичная картинка, которую потом придётся спасать на вёрстке.',
          en: 'When one engineer owns both design and code, layouts are born with real browser physics in mind rather than static mockups that have to be rescued during implementation.',
          de: articlesDe['head-line-and-direct-work'].sections[2].callout,
          zh: articlesZh['head-line-and-direct-work'].sections[2].callout,
        },
      },
      {
        title: {
          ru: 'Почему заказчику не обязателен сорокастраничный талмуд на старте',
          en: 'Why business owners shouldn’t have to write a 40-page spec',
          de: articlesDe['head-line-and-direct-work'].sections[3].title,
          zh: articlesZh['head-line-and-direct-work'].sections[3].title,
        },
        body: {
          ru: 'Ещё один важный вывод из этого запуска: предприниматель отлично знает свой бизнес и своих гостей, но он не обязан разбираться во фреймворках, брейкпоинтах и структуре заголовков от `H1` до `H3`. Требовать от него сухое формальное ТЗ до начала разговора значит просто перекладывать свою работу на чужие плечи.\n\nНормальный процесс выглядит проще и человечнее: мы созваниваемся или списываемся в Telegram, обсуждаем задачу человеческим языком, я сам собираю логику разделов, показываю живые промежуточные этапы в браузере, а в финале передаю готовый быстрый сайт `headlinespb.ru`, все доступы и чистый исходный код. Именно так HEAD LINE ушёл в релиз: спокойно, предсказуемо и сразу в боевую работу.',
          en: 'Another takeaway from launching HEAD LINE: a business owner knows their craft and their clientele inside out, and they should never be forced to speak in frameworks, breakpoints, or `H1` to `H3` heading hierarchies. Asking a client to write a rigid forty-page technical specification upfront just shifts the engineer’s job onto them.\n\nA healthier workflow starts with a plain conversation on Telegram about business goals. From there, I map out the page logic, share live browser previews at clear milestones, and hand over a fast production site at `headlinespb.ru` with 100% repository and domain ownership. That is how HEAD LINE shipped: calmly, predictably, and ready for daily bookings.',
          de: articlesDe['head-line-and-direct-work'].sections[3].body,
          zh: articlesZh['head-line-and-direct-work'].sections[3].body,
        },
      },
    ],
  },
  {
    slug: 'motion-and-webgl-without-lag',
    date: '2026-06-29',
    readTime: {
      ru: '8 мин',
      en: '8 min',
      de: articlesDe['motion-and-webgl-without-lag'].readTime,
      zh: articlesZh['motion-and-webgl-without-lag'].readTime,
    },
    category: {
      ru: 'Разработка',
      en: 'Development',
      de: articlesDe['motion-and-webgl-without-lag'].category,
      zh: articlesZh['motion-and-webgl-without-lag'].category,
    },
    title: {
      ru: '3D и анимация, которые не бесят: как держать честные 60 FPS в браузере и не превращать сайт в заставку',
      en: '3D and motion that don’t annoy people: holding a real 60 FPS without turning a site into an intro screen',
      de: articlesDe['motion-and-webgl-without-lag'].title,
      zh: articlesZh['motion-and-webgl-without-lag'].title,
    },
    excerpt: {
      ru: 'Заметки из практики работы с WebGL, GLSL-шейдерами и интерфейсными переходами: тайминги восприятия, скрытые убийцы видеокарты и уважение к времени пользователя.',
      en: 'Practical notes from building WebGL stages, GLSL shaders, and route transitions: perceptual timing windows, hidden GPU bottlenecks, and respecting user intent.',
      de: articlesDe['motion-and-webgl-without-lag'].excerpt,
      zh: articlesZh['motion-and-webgl-without-lag'].excerpt,
    },
    intro: {
      ru: 'У многих разработчиков и клиентов сложные отношения с веб-анимацией, и на то есть веские причины. Все мы открывали «фестивальные» сайты, где кулер ноутбука мгновенно уходит на взлётный режим, скролл вязнет в киселе, а чтобы прочитать одну строчку контактов, нужно переждать трёхсекундный пролёт светящихся фигур.\n\nРаботая с кастомными 3D-сценами на `ogl`, шейдерами и переходами между страницами (в том числе прямо на этом сайте), я сформулировал для себя жёсткое правило: если движение задерживает человека или роняет частоту кадров, его нужно не «украшать», а безжалостно чинить или убирать.',
      en: 'Many developers and clients are understandably skeptical of heavy web animation. We have all visited award-chasing sites where laptop fans immediately spin up like jet engines, scrolling feels hijacked through molasses, and reading a single contact line requires waiting out a three-second light show.\n\nBuilding custom `ogl` 3D stages, GLSL shaders, and page transitions, including the ones running on this portfolio, pushed me toward a strict engineering rule: whenever motion delays the visitor or drops frames, you either fix its physics and budget or cut it entirely.',
      de: articlesDe['motion-and-webgl-without-lag'].intro,
      zh: articlesZh['motion-and-webgl-without-lag'].intro,
    },
    sections: [
      {
        title: {
          ru: 'Если анимацию хочется пропустить, это баг, а не арт-дирекшн',
          en: 'If someone wants to skip your animation, that’s a bug',
          de: articlesDe['motion-and-webgl-without-lag'].sections[0].title,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[0].title,
        },
        body: {
          ru: 'В хорошем интерфейсе движение решает ту же задачу, что и типографика или отступы: оно объясняет иерархию и устройство пространства. Когда карточки по очереди занимают свои места или фоновая 3D-сцена плавно меняет глубину при скролле, мозг без лишних усилий считывает ритм страницы, понимает, что открылся новый смысловой слой, и не теряет точку фокуса при резкой смене экрана.\n\nПроблемы начинаются там, где анимация ставит себя впереди контента. Кнопка «Пропустить заставку» почти всегда служит чистосердечным признанием автора в том, что он украл у посетителя время ради собственной демонстрации. Любая интерактивная графика обязана жить в параллельном слое (`pointer-events: none`): задавать глубину и тактильный отклик, но никогда не блокировать клик, чтение или прокрутку.',
          en: 'In a well-built interface, motion does the exact same job as typography and spacing: it clarifies hierarchy and spatial relationships. When cards settle into place sequentially or a background 3D stage shifts depth with scroll, your eyes track structural changes effortlessly instead of absorbing jarring layout jumps.\n\nTrouble starts the moment animation puts itself ahead of content. A “Skip Intro” button is practically a signed confession that the creator valued showing off over the visitor’s time. Interactive graphics belong on a non-blocking plane (`pointer-events: none`), adding depth and tactile feedback without ever blocking reading, scrolling, or clicking.',
          de: articlesDe['motion-and-webgl-without-lag'].sections[0].body,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[0].body,
        },
        callout: {
          ru: 'Кнопка «Пропустить интро» почти всегда означает одно: интерфейс поставил собственное шоу выше задачи человека, который пришёл на сайт по делу.',
          en: 'A “Skip Intro” button almost always means one thing: the interface valued its own light show over the person who came to get something done.',
          de: articlesDe['motion-and-webgl-without-lag'].sections[0].callout,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[0].callout,
        },
      },
      {
        title: {
          ru: 'Окно 400-700 миллисекунд и тест на нетерпеливый клик',
          en: 'The 400-700 ms window and the impatient double-click test',
          de: articlesDe['motion-and-webgl-without-lag'].sections[1].title,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[1].title,
        },
        body: {
          ru: 'При переходах между страницами есть очень узкий коридор комфорта. Всё, что короче `200 мс`, на крупном экране выглядит как нервный сбой рендера. Всё, что тянется дольше `750-800 мс`, начинает восприниматься как тормоза сети, особенно когда человек зашёл на сайт во второй раз и уже точно знает, в какой раздел идёт.\n\nЗолотая середина для межстраничного перехода лежит в районе `400-700 мс` с быстрым стартом и мягким затуханием в конце (`cubic-bezier(0.22, 1, 0.36, 1)`). Но ещё важнее то, о чём часто забывают в туториалах: переход обязан уметь прерываться. Если пользователь кликнул «Работы», а через `150 мс` передумал и нажал «Блог», старые таймеры должны мгновенно очищаться без залипших оверлеев и сломанной истории браузера.',
          en: 'Route transitions operate inside a surprisingly narrow perceptual window. Anything faster than `200 ms` across a full viewport registers as an accidental layout flash. Anything stretching past `750-800 ms` starts feeling like network lag, especially on a visitor’s third or fourth click when they already know where they are headed.\n\nThe sweet spot sits around `400-700 ms` with brisk initial velocity and a long, gentle deceleration tail (`cubic-bezier(0.22, 1, 0.36, 1)`). Just as important is interruptibility: if someone clicks “Work” and changes their mind `150 ms` later to click “Journal,” active timers must cancel cleanly with zero stuck overlays or broken browser history.',
          de: articlesDe['motion-and-webgl-without-lag'].sections[1].body,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[1].body,
        },
        spec: {
          overline: {
            ru: 'Шкала восприятия межстраничных переходов',
            en: 'Perceptual timing budget for route transitions',
            de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.overline,
            zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.overline,
          },
          metrics: [
            {
              label: {
                ru: '< 200 мс',
                en: '< 200 ms',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[0].label,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[0].label,
              },
              value: {
                ru: 'Ощущается как резкий скачок вёрстки',
                en: 'Feels like an abrupt layout glitch',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[0].value,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: '400-700 мс',
                en: '400-700 ms',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[1].label,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[1].label,
              },
              value: {
                ru: 'Плавная связь экранов без ожидания',
                en: 'Smooth spatial link, zero perceived wait',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[1].value,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: '> 800 мс',
                en: '> 800 ms',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[2].label,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[2].label,
              },
              value: {
                ru: 'Считывается мозгом как задержка сети',
                en: 'Registers as sluggish network lag',
                de: articlesDe['motion-and-webgl-without-lag'].sections[1].spec.metrics[2].value,
                zh: articlesZh['motion-and-webgl-without-lag'].sections[1].spec.metrics[2].value,
              },
            },
          ],
        },
      },
      {
        title: {
          ru: 'На чём на самом деле горят видеокарты ноутбуков',
          en: 'What actually melts laptop GPUs in production',
          de: articlesDe['motion-and-webgl-without-lag'].sections[2].title,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[2].title,
        },
        body: {
          ru: 'Удивительно, но просадки FPS на сайтах с 3D чаще всего вызывает даже не количество треугольников в сцене, а конфликт между WebGL-холстом и обычным CSS поверх него. Классический пример: положить полупрозрачные карточки с `backdrop-filter: blur(20px)` поверх полноэкранного шейдера, который перерисовывается шестьдесят раз в секунду. Браузер вынужден на каждом кадре заново копировать буфер текстуры и размывать огромные области на высоком разрешении. На 4K-мониторе или MacBook с Retina это моментально съедает весь бюджет кадра в `16.6 мс`.\n\nЧтобы интерфейс летал, приходится быть прагматичным инженером. Матовые карточки с тонким направленным бликом на рамке выглядят чище и благороднее размытого стекла, но стоят для композитора браузера почти ноль. Сам DPR для тяжёлых шейдеров разумно ограничивать в пределах от `1.5` до `1.75` (глаз не отличит разницу в мягком свечении от `3.0`, а нагрузка на пиксельный шейдер падает втрое), а любой канвас, ушедший за пределы экрана или в фоновую вкладку, должен немедленно вставать на паузу через `IntersectionObserver` и `visibilitychange`.',
          en: 'Surprisingly, frame drops on 3D websites rarely come from raw triangle counts alone; they come from compositing wars between WebGL canvases and CSS stacked above them. The worst offender is layering several `backdrop-filter: blur(20px)` cards directly over a full-screen 60 FPS shader. On every single tick, the browser has to sample, copy, and blur huge high-DPI buffers, blowing right past the `16.6 ms` frame budget on Retina laptops.\n\nKeeping pages effortless requires pragmatic engineering discipline. Matte obsidian surfaces with directional border highlights look sharper than muddy frosted glass while costing the compositor almost nothing. Capping WebGL device pixel ratio between `1.5` and `1.75` cuts fragment shader load dramatically with zero visible loss on atmospheric lighting, and pausing render loops via `IntersectionObserver` and `visibilitychange` keeps idle tabs completely silent.',
          de: articlesDe['motion-and-webgl-without-lag'].sections[2].body,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[2].body,
        },
        spec: {
          overline: {
            ru: 'Чек-лист честных 60 FPS для WebGL-сцены',
            en: 'Production 60 FPS WebGL discipline',
            de: articlesDe['motion-and-webgl-without-lag'].sections[2].spec.overline,
            zh: articlesZh['motion-and-webgl-without-lag'].sections[2].spec.overline,
          },
          flow: [
            {
              ru: 'Матовый CSS без blur',
              en: 'Zero Backdrop Blur',
              de: articlesDe['motion-and-webgl-without-lag'].sections[2].spec.flow[0],
              zh: articlesZh['motion-and-webgl-without-lag'].sections[2].spec.flow[0],
            },
            {
              ru: 'Лимит DPR 1.5-1.75',
              en: 'DPR Cap 1.5-1.75',
              de: articlesDe['motion-and-webgl-without-lag'].sections[2].spec.flow[1],
              zh: articlesZh['motion-and-webgl-without-lag'].sections[2].spec.flow[1],
            },
            {
              ru: 'Пауза вне экрана',
              en: 'Offscreen Sleep',
              de: articlesDe['motion-and-webgl-without-lag'].sections[2].spec.flow[2],
              zh: articlesZh['motion-and-webgl-without-lag'].sections[2].spec.flow[2],
            },
            {
              ru: 'Кадр <= 16.6 мс',
              en: '<= 16.6 ms Frame',
              de: articlesDe['motion-and-webgl-without-lag'].sections[2].spec.flow[3],
              zh: articlesZh['motion-and-webgl-without-lag'].sections[2].spec.flow[3],
            },
          ],
        },
        code: {
          overline: {
            ru: 'Контроль DPR и спящий режим WebGL вне экрана',
            en: 'DPR budget & zero-cost offscreen sleep loop',
            de: articlesDe['motion-and-webgl-without-lag'].sections[2].code.overline,
            zh: articlesZh['motion-and-webgl-without-lag'].sections[2].code.overline,
          },
          lang: 'TypeScript · OGL WebGL',
          snippet: `const renderer = new Renderer({
  dpr: Math.min(window.devicePixelRatio || 1, 1.75),
  alpha: true,
  powerPreference: 'high-performance',
});

const io = new IntersectionObserver(([entry]) => {
  inViewport = entry.isIntersecting;
  inViewport && !document.hidden ? startLoop() : stopLoop();
});`,
        },
      },
      {
        title: {
          ru: 'Хорошая сцена спокойно переживает отключение 3D',
          en: 'A solid interface survives with 3D turned off',
          de: articlesDe['motion-and-webgl-without-lag'].sections[3].title,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[3].title,
        },
        body: {
          ru: 'Настоящая проверка архитектуры интерфейса состоит в том, чтобы мысленно выключить все шейдеры, пружины и параллаксы и посмотреть на остаток. Если без анимации страница рассыпается, текст перестаёт читаться, а кнопки теряют иерархию, значит 3D использовали как костыль для слабой вёрстки.\n\nПоэтому поддержка `prefers-reduced-motion` и аккуратная деградация на слабых мобильных чипах закладываются с первой строчки. Когда у человека включено системное ограничение движения или разряжается телефон, сайт без лишней драмы отключает тяжёлые пролёты и оставляет главное: чистую типографику, мгновенный отклик и ясную структуру смыслов.',
          en: 'The best litmus test for any rich interface is mentally switching off every shader, spring, and scroll reveal to inspect what remains. If removing motion makes text illegible or collapses visual hierarchy, 3D was acting as a crutch for weak layout fundamentals.\n\nRespecting `prefers-reduced-motion` and scaling down gracefully on modest mobile GPUs belongs in the foundation, not an afterthought. When a visitor prefers stillness or visits on a battery-saving phone, heavy motion steps aside cleanly, leaving crisp typography, instant navigation, and clear content intact.',
          de: articlesDe['motion-and-webgl-without-lag'].sections[3].body,
          zh: articlesZh['motion-and-webgl-without-lag'].sections[3].body,
        },
      },
    ],
  },
  {
    slug: 'mindflow-adaptive-audio-architecture',
    date: '2026-06-04',
    readTime: {
      ru: '9 мин',
      en: '9 min',
      de: articlesDe['mindflow-adaptive-audio-architecture'].readTime,
      zh: articlesZh['mindflow-adaptive-audio-architecture'].readTime,
    },
    category: {
      ru: 'Архитектура',
      en: 'Architecture',
      de: articlesDe['mindflow-adaptive-audio-architecture'].category,
      zh: articlesZh['mindflow-adaptive-audio-architecture'].category,
    },
    title: {
      ru: 'Почему в MindFlow нейросеть не сочиняет музыку: как устроен адаптивный звук под состояние человека',
      en: 'Why AI doesn’t compose the music in MindFlow: engineering adaptive sound around human context',
      de: articlesDe['mindflow-adaptive-audio-architecture'].title,
      zh: articlesZh['mindflow-adaptive-audio-architecture'].title,
    },
    excerpt: {
      ru: 'Взгляд под капот собственного R&D-продукта на Flutter, Swift и Kotlin: почему синтетическая генерация музыки утомляет слух, зачем нужен единый контур Core ML / LiteRT и как 4 слоя FLAC 48 кГц сводятся в реальном времени.',
      en: 'Under the hood of my independent R&D app on Flutter, Swift, and Kotlin: why synthetic AI music fatigues the ear, how one neural model runs on Core ML and LiteRT, and how 4 lossless 48 kHz FLAC stems adapt in real time.',
      de: articlesDe['mindflow-adaptive-audio-architecture'].excerpt,
      zh: articlesZh['mindflow-adaptive-audio-architecture'].excerpt,
    },
    intro: {
      ru: 'Сегодня слова «ИИ» и «генеративный» пытаются приклеить к любому приложению, даже туда, где они откровенно портят продукт. Когда я начинал проектировать MindFlow, кроссплатформенное приложение для адаптивных звуковых сессий фокуса, отдыха и сна, самым очевидным соблазном было заставить нейросеть генерировать эмбиент-музыку прямо на лету.\n\nХватило нескольких недель честных тестов в наушниках, чтобы отказаться от этой идеи. И именно этот отказ определил всю архитектуру продукта: от четырёхслойного нативного транспорта 48 кГц до локальной нейросети оценки намерения сцены.',
      en: 'Right now, teams try to bolt “generative AI” onto every app imaginable, even where it actively hurts the user experience. When I started designing MindFlow, my cross-platform app for adaptive focus, rest, and sleep sessions, the obvious temptation was letting a neural model generate ambient music from scratch on the fly.\n\nA few weeks of honest headphone testing killed that idea completely. Walking away from synthetic audio generation ended up shaping MindFlow’s entire architecture, from its frame-accurate 48 kHz four-stem audio transport to its on-device scene-intent model.',
      de: articlesDe['mindflow-adaptive-audio-architecture'].intro,
      zh: articlesZh['mindflow-adaptive-audio-architecture'].intro,
    },
    sections: [
      {
        title: {
          ru: 'Почему полностью сгенерированный ИИ-звук мешает расслабиться',
          en: 'Why raw AI-generated audio fights genuine relaxation',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[0].title,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[0].title,
        },
        body: {
          ru: 'Когда человек включает обычную песню на три минуты, мелкие шероховатости спектра или странные фазовые склейки почти незаметны за ритмом и вокалом. Но в медитации или глубокой вечерней фокусировке слух работает совсем иначе: в тишине мозг обострённо ловит любую фальшь, металлический призвук на высоких частотах и неестественную «пластмассовую» петлю. Вместо того чтобы отпустить напряжение, нервная система подсознательно ждёт следующего артефакта.\n\nК тому же генерация сырого аудиопотока нейросетью в реальном времени означает либо постоянную зависимость от тяжёлого облачного сервера и интернета, либо перегретый телефон, который съедает двадцать процентов заряда за одну двадцатиминутную сессию. Для приложения, которое должно спокойно работать в самолёте или перед сном в режиме `Airplane Mode`, такой компромисс просто не имеет смысла.',
          en: 'During a busy three-minute pop track, minor spectral artifacts or strange phase smears hide easily behind drums and vocals. Meditation and deep evening focus work very differently: in quiet acoustic space, the human ear becomes hyper-sensitive to metallic high-frequency shimmer, unnatural harmonic drift, and synthetic looping. Instead of letting go, your nervous system stays subtly on guard.\n\nOn top of that, streaming neural waveform generation either chains the app to expensive cloud inference or turns the user’s phone warm while draining battery in twenty minutes. For a wellness tool meant to work reliably on a night flight or beside your bed in `Airplane Mode`, that trade-off fails immediately.',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[0].body,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[0].body,
        },
        callout: {
          ru: 'В тихой вечерней практике ухо мгновенно считывает синтетическую фальшь: там, где человек хочет выдохнуть, нейросеть не должна изобретать случайные звуковые волны.',
          en: 'In quiet evening practice, the human ear catches synthetic artifacts instantly: where someone needs to exhale, a neural net shouldn’t be gambling with raw waveforms.',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[0].callout,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[0].callout,
        },
      },
      {
        title: {
          ru: 'Живая режиссура четырёх стемов вместо синтетической лотереи',
          en: 'Four-stem studio sound design instead of a synthetic lottery',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[1].title,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[1].title,
        },
        body: {
          ru: 'С другой стороны, классические приложения с готовыми `MP3` файлами тоже быстро упираются в потолок: включаешь одну и ту же «Вечернюю практику» в пятый раз, и мозг уже наизусть помнит, на какой секунде упадёт капля дождя или вступит аккорд. Магия живого присутствия исчезает.\n\nПоэтому ядро MindFlow устроено как строгий студийный транспорт на сетке `24-bit / 48 kHz FLAC`. Каждое из восьми основных состояний раскладывается на четыре синхронные роли: `drone` (глубокая тональная опора), `pad` (гармоническое пространство), `texture` (атмосферная или природная фактура, которую в конструкторе «Мой микс» можно заменить на любое проверенное окружение) и `pulse` (мягкая ритмическая или бинауральная пульсация), плюс редкие акустические акценты поющих чаш `one-shots`. Вместо генерации случайных нот планировщик выстраивает двух-четырёхминутные кроссфейды между тремя авторскими сетами по единой покадровой сетке и в реальном времени управляет балансом слоёв, срезом нижних частот `400 Hz – 20 kHz`, задержкой и глубиной реверберации.',
          en: 'At the other extreme, traditional meditation apps built around static `MP3` files hit their own wall: play the same “Evening Wind-Down” session five times and your brain memorizes the exact second every raindrop or chord enters. The sense of living space disappears.\n\nMindFlow’s core operates instead as a frame-accurate studio transport running `24-bit / 48 kHz FLAC` masters. Each of the eight core states is authored across four synchronous stem roles: `drone` (deep tonal foundation), `pad` (harmonic space), `texture` (organic ambience, swappable with natural environments in the custom mix builder), and `pulse` (subtle rhythmic or binaural cadence), accented by sparse singing-bowl `one-shots`. Rather than inventing random notes, the arranger schedules two-to-four-minute crossfades across three authored sets on a shared frame grid while sculpting layer balance, logarithmic `400 Hz – 20 kHz` low-pass filtering, delay, and reverb in real time.',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[1].body,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[1].body,
        },
      },
      {
        title: {
          ru: 'За что на самом деле отвечает контур SceneIntent AI',
          en: 'What the SceneIntent AI layer actually does instead',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].title,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].title,
        },
        body: {
          ru: 'Вот здесь машинное обучение оказывается ровно на своём месте. Вместо того чтобы подменять композитора, единая локальная модель `scene-intent-v1` (`Dense 22 → 16 → 16 → 6`), обученная в `Python / Keras` и экспортированная из одних весов сразу в `Core ML` для iOS и `LiteRT` для Android с математическим паритетом `< 1.8e-7`, решает задачу интерпретации человеческого контекста.\n\nНа вход подаётся вектор из `22` признаков: циклическое локальное время, офлайн-расчёт фазы светового дня от восхода до заката, сглаженное движение смартфона, текущая фаза сессии, ручные поправки по осям «Воздух» и «Фокус», а при отдельном согласии пользователя — длительность сна за сутки и средний пульс из `Apple Health` / `Health Connect` (по умолчанию все чувствительные датчики выключены и никогда не уходят на сервер). Модель выдаёт шесть семантических коэффициентов (`energy`, `density`, `brightness`, `movement`, `stability`, `pulse_presence`), которые проходят через защитные рамки `SceneIntentGuardrails`: например, после недосыпа поздно вечером движок мягко приглушает верхний спектр, расширяет реверберацию и ограничивает скорость любых переходов.',
          en: 'This is where machine learning genuinely shines. Rather than pretending to be a composer, a single compact neural network, `scene-intent-v1` (`Dense 22 → 16 → 16 → 6`), trained in `Python / Keras` and exported directly from identical weights to `Core ML` on iOS and `LiteRT` on Android with `< 1.8e-7` numerical parity, interprets human context.\n\nIt reads a `22`-feature vector: cyclical local time, offline solar-arc daylight phase, smoothed accelerometer motion, session phase progress, manual “Air” and “Focus” adjustments, plus strictly opt-in 24-hour sleep duration and heart rate via `Apple Health` / `Health Connect` (disabled by default and processed 100% locally). The model outputs six semantic intent axes (`energy`, `density`, `brightness`, `movement`, `stability`, `pulse_presence`) bounded by `SceneIntentGuardrails`, softening upper frequencies, widening spatial reverb, and clamping slew rates on sleep-deprived evenings without forcing a tired user to tweak ten sliders.',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].body,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].body,
        },
        spec: {
          overline: {
            ru: 'Конвейер SceneIntent AI в MindFlow',
            en: 'MindFlow SceneIntent AI pipeline',
            de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].spec.overline,
            zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].spec.overline,
          },
          flow: [
            {
              ru: 'Время, свет дня, сон, пульс',
              en: 'Time, Daylight, Sleep, HR',
              de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[0],
              zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[0],
            },
            {
              ru: 'Core ML / LiteRT (22 → 6)',
              en: 'Core ML / LiteRT (22 → 6)',
              de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[1],
              zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[1],
            },
            {
              ru: 'SceneIntent + Guardrails',
              en: 'SceneIntent + Guardrails',
              de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[2],
              zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[2],
            },
            {
              ru: 'Микс 4 FLAC-стемов',
              en: '4-Stem FLAC Mix',
              de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[3],
              zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].spec.flow[3],
            },
          ],
        },
        code: {
          overline: {
            ru: 'Защитные рамки SceneIntentGuardrails после инференса 22 → 6',
            en: 'Post-inference SceneIntentGuardrails clamping',
            de: articlesDe['mindflow-adaptive-audio-architecture'].sections[2].code.overline,
            zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[2].code.overline,
          },
          lang: 'Dart 3.10 · MindFlow',
          snippet: `SceneIntent applyEveningGuardrails(SceneIntent raw, ContextVector ctx) {
  final lateSleepDebt = ctx.isLateNight && ctx.sleepHours24h < 6.0;
  return raw.copyWith(
    brightness: (lateSleepDebt ? raw.brightness * 0.62 : raw.brightness).clamp(0.12, 0.85),
    pulsePresence: lateSleepDebt ? math.min(raw.pulsePresence, 0.28) : raw.pulsePresence,
    maxSlewPerSec: lateSleepDebt ? 0.035 : 0.080,
  );
}`,
        },
      },
      {
        title: {
          ru: 'Как развести Flutter-интерфейс и нативное аудио 48 кГц без щелчков',
          en: 'Clean boundaries between Flutter UI and 48 kHz native DSP',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].title,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].title,
        },
        body: {
          ru: 'Чтобы такая система ощущалась цельной, пришлось провести строгую архитектурную границу внутри приложения. Весь интерфейс, пять процедурных визуальных практик на `CustomPainter`, конструктор миксов и продуктовая логика на feature-first структуре написаны на `Flutter 3.38` и `Dart 3.10+` с точечными `ValueNotifier` и покрыты `152` автотестами.\n\nА всё, что касается покадрового сведения `FLAC`-потоков и локального инференса, вынесено за канал `mindflow_audio` в чистые нативные движки на `Swift` и `Kotlin`. На iOS работает фиксированный `48 kHz` граф на `AVAudioEngine` с пулом готовых узлов без переподключений в реальном времени, а на Android — собственный PCM-транспорт на `MediaCodec` + `AudioTrack` (в паре с `ExoPlayer` и `SoundPool`), бесшовной склейкой петель и allocation-free soft-knee лимитером. Расписание кроссфейдов передаётся нативному транспорту до старта, поэтому визуализация дышит на `60 FPS`, а многочасовая ночная сессия идёт без единого щелчка даже при спящем в фоне Dart-потоке.',
          en: 'Making this feel effortless required drawing a strict architectural boundary inside the app. All product flows, five procedural `CustomPainter` visual practices, the custom mix builder, and feature-first state modules run in `Flutter 3.38` and `Dart 3.10+` using lightweight `ValueNotifier` primitives backed by `152` automated tests.\n\nMeanwhile, sample-accurate `48 kHz FLAC` transport and model inference live behind the `mindflow_audio` bridge in native `Swift` and `Kotlin`. iOS runs a static `AVAudioEngine` render graph with pre-attached layer banks that never mutate live connections, while Android pairs a custom `MediaCodec` + `AudioTrack` PCM transport (alongside `ExoPlayer` and `SoundPool`) with derivative-continuous loop anchoring and an allocation-free soft-knee limiter. Because transition timelines are armed natively upfront, `CustomPainter` visuals stay locked at `60 FPS` and multi-hour sleep sessions crossfade click-free even while Dart is suspended in the background.',
          de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].body,
          zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].body,
        },
        spec: {
          overline: {
            ru: 'Разделение слоёв внутри клиента',
            en: 'Cross-platform layer separation',
            de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.overline,
            zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.overline,
          },
          metrics: [
            {
              label: {
                ru: 'UI и практики',
                en: 'UI & Practices',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[0].label,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[0].label,
              },
              value: {
                ru: 'Flutter 3.38 + CustomPainter (152 теста)',
                en: 'Flutter 3.38 + CustomPainter (152 tests)',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[0].value,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: 'Строгий транспорт',
                en: 'Strict Transport',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[1].label,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[1].label,
              },
              value: {
                ru: 'Swift AVAudioEngine · Kotlin AudioTrack 48 kHz',
                en: 'Swift AVAudioEngine · Kotlin AudioTrack 48 kHz',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[1].value,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: 'Инференс ИИ',
                en: 'AI Inference',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[2].label,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[2].label,
              },
              value: {
                ru: 'Core ML + LiteRT офлайн (паритет < 1.8e-7)',
                en: 'Offline Core ML + LiteRT (< 1.8e-7 parity)',
                de: articlesDe['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[2].value,
                zh: articlesZh['mindflow-adaptive-audio-architecture'].sections[3].spec.metrics[2].value,
              },
            },
          ],
        },
      },
    ],
  },
  {
    slug: 'architecture-that-survives-growth',
    date: '2026-05-12',
    cover: '/sergey-abramyan-araven.webp',
    readTime: {
      ru: '7 мин',
      en: '7 min',
      de: articlesDe['architecture-that-survives-growth'].readTime,
      zh: articlesZh['architecture-that-survives-growth'].readTime,
    },
    category: {
      ru: 'Архитектура',
      en: 'Architecture',
      de: articlesDe['architecture-that-survives-growth'].category,
      zh: articlesZh['architecture-that-survives-growth'].category,
    },
    title: {
      ru: 'Архитектура на вырост: три роли в одном бренде, честные двуязычные URL и связка Flutter + Go без хаоса',
      en: 'Architecture built to last: three roles in one brand, honest bilingual URLs, and Flutter + Go without chaos',
      de: articlesDe['architecture-that-survives-growth'].title,
      zh: articlesZh['architecture-that-survives-growth'].title,
    },
    excerpt: {
      ru: 'Как решения, принятые в первые два дня проекта, спасают от переписывания всего кода через полгода на примерах экосистемы ARAVEN, мультиязычных сайтов и собственного мессенджера.',
      en: 'How structural choices made in the first forty-eight hours prevent painful rewrites months later, illustrated through the ARAVEN ecosystem, bilingual routing, and a custom Go messenger.',
      de: articlesDe['architecture-that-survives-growth'].excerpt,
      zh: articlesZh['architecture-that-survives-growth'].excerpt,
    },
    intro: {
      ru: 'Архитектуру часто представляют как скучные схемы со стрелочками для огромных корпораций. На практике всё куда прозаичнее: плохая архитектура проявляется тогда, когда заказчик через месяц после релиза просит добавить второй язык, новый раздел услуг или соседний сценарий, а разработчик вздыхает и понимает, что проще снести половину проекта, чем аккуратно встроить новое.\n\nВ реальной работе, будь то персональная веб-платформа или клиент-серверное приложение, устойчивость системы закладывается в самые первые дни. И держится она на трёх простых вещах: честной маршрутизации аудиторий, предсказуемых адресах данных и чётких границах ответственности между модулями.',
      en: 'People often picture software architecture as dry enterprise diagrams full of boxes and arrows. In day-to-day work, architecture is much simpler: bad architecture is what makes a developer sigh a month after launch when adding a second language or a new service vertical requires tearing half the project down.\n\nWhether I am building a multi-page web platform or a realtime client-server app, long-term resilience comes down to choices made in the first two days: honest audience routing, canonical URLs, and crisp boundaries between modules.',
      de: articlesDe['architecture-that-survives-growth'].intro,
      zh: articlesZh['architecture-that-survives-growth'].intro,
    },
    sections: [
      {
        title: {
          ru: 'Как уживаются психолог, тренер и музыкант ARAVEN на одном домене',
          en: 'Housing a psychologist, coach, and ARAVEN musician under one roof',
          de: articlesDe['architecture-that-survives-growth'].sections[0].title,
          zh: articlesZh['architecture-that-survives-growth'].sections[0].title,
        },
        body: {
          ru: 'Показательный пример из веб-практики даёт персональная платформа Сергея Абрамяна. В жизни один человек органично совмещает три совершенно разных масштаба: частную психологическую практику, публичные тренинги и электронный музыкальный проект `ARAVEN`. Попытка смешать всё это на одной длинной странице превратила бы сайт в ребус: человек в остром личном запросе ищет бережную консультацию, а ему навстречу вылетает афиша ночного релиза, или наоборот.\n\nВместо того чтобы дробить личный бренд на три разрозненных лендинга, мы спроектировали многостраничный хаб с умным разведением сценариев. Общая типографика и культура вёрстки удерживают ощущение одного автора, но уже с порога каждая аудитория уходит в свой чистый коридор со своим тоном общения, темпом и целевым действием. Новое направление в такой сетке добавляется как самостоятельный узел, не ломая соседние разделы.',
          en: 'A vivid example from my web work is Sergey Abramyan’s personal platform. One person naturally unites three distinct worlds: private psychological consulting, public coaching workshops, and the electronic music project `ARAVEN`. Dumping all three onto a single long landing page creates instant friction, since someone seeking a quiet therapy session collides with club release artwork while music fans wade through clinical copy.\n\nInstead of splintering his identity across three disconnected micro-sites, we designed a multi-page hub with deliberate audience routing. Shared typographic craft keeps the personal brand unmistakable, while visitors immediately step into dedicated pathways with appropriate tone, pacing, and calls to action. Adding a fourth facet later means plugging in a clean module rather than redesigning the house.',
          de: articlesDe['architecture-that-survives-growth'].sections[0].body,
          zh: articlesZh['architecture-that-survives-growth'].sections[0].body,
        },
      },
      {
        title: {
          ru: 'Два языка начинаются с URL и уважения к выбору человека',
          en: 'Bilingual systems start with URLs and respecting human choice',
          de: articlesDe['architecture-that-survives-growth'].sections[1].title,
          zh: articlesZh['architecture-that-survives-growth'].sections[1].title,
        },
        body: {
          ru: 'Та же история работает и с двуязычными сайтами. Самый хрупкий путь состоит в том, чтобы хранить язык только во внутреннем состоянии кнопки `RU / EN` или, ещё хуже, плодить две отдельные папки с дублированной вёрсткой, которые начинают разъезжаться уже после третьей правки. Как только вы отправляете кому-то ссылку на английскую статью в Telegram, а у получателя открывается русская главная, вся магия заканчивается.\n\nКогда локаль живёт прямо в маршруте (`/ru/journal/...` и `/en/journal/...`), каждая страница получает свой однозначный адрес для людей, закладок и поисковых роботов. А единственное золотое правило определения языка звучит просто: подсмотреть язык браузера уместно ровно один раз, при самом первом входе по чистому домену. Как только человек вручную переключил язык, его явный выбор в `localStorage` должен сохраняться и быть главнее любой автоматики и геолокации.',
          en: 'Bilingual websites suffer from a similar shortcut trap. Storing language only inside ephemeral component state, or duplicating HTML templates across two folders that drift apart by week three, breaks as soon as someone shares an English article link in Telegram and the recipient lands on a Russian homepage.\n\nPutting locale directly in the URL path (`/ru/journal/...` and `/en/journal/...`) gives every view a predictable, shareable, search-indexed address. And language detection only needs one golden rule: checking browser preferences is helpful once on a bare root visit, after which an explicit manual switch in `localStorage` must always override geolocation or browser headers.',
          de: articlesDe['architecture-that-survives-growth'].sections[1].body,
          zh: articlesZh['architecture-that-survives-growth'].sections[1].body,
        },
        callout: {
          ru: 'Автоопределение языка полезно ровно один раз при первом визите. После ручного переключения выбор человека обязан быть главнее любых заголовков браузера.',
          en: 'Automatic language detection helps exactly once on the first visit. After a manual switch, human choice must override every browser header.',
          de: articlesDe['architecture-that-survives-growth'].sections[1].callout,
          zh: articlesZh['architecture-that-survives-growth'].sections[1].callout,
        },
      },
      {
        title: {
          ru: 'Граница между Flutter и Go, когда интернет пропадает в лифте',
          en: 'Drawing the Flutter + Go line when the elevator kills your signal',
          de: articlesDe['architecture-that-survives-growth'].sections[2].title,
          zh: articlesZh['architecture-that-survives-growth'].sections[2].title,
        },
        body: {
          ru: 'В мобильной и серверной разработке цена архитектурных компромиссов ещё выше. Работая над собственным защищённым мессенджером на связке `Flutter` / `Dart` + `Go 1.23` + `PostgreSQL 16` + `Redis 7` + `MinIO`, очень быстро понимаешь: в идеальном Wi-Fi работает вообще любой код, а настоящая проверка начинается в метро и лифте, когда `WebSocket` соединение рвётся посреди отправки сообщения с вложением.\n\nЧтобы клиент не превращался в клубок гонок состояний, сервер на Go держит строгий, минималистичный контракт событий и идемпотентные идентификаторы сообщений, PostgreSQL отвечает за надёжную историю, Redis берёт на себя быстрые статусы присутствия, а S3-совместимое хранилище MinIO хранит медиафайлы отдельно от текстового потока. Тогда Flutter-клиент всегда точно знает статус каждого пакета и спокойно досылает очередь без дублей, как только сеть вернулась.',
          en: 'In client-server engineering, sloppy boundaries hurt even faster. While building my cross-platform Messenger on `Flutter` / `Dart`, `Go 1.23`, `PostgreSQL 16`, `Redis 7`, and `MinIO`, one truth stood out immediately: almost any code works on studio Wi-Fi, whereas real architecture is tested inside an elevator when a `WebSocket` drops mid-upload.\n\nTo keep the reactive client free of race conditions, the Go backend enforces strict event contracts and idempotent client message IDs, PostgreSQL owns durable history, Redis handles ephemeral presence, and MinIO isolates media payloads from the realtime message stream. The Flutter app always knows exact delivery states and reconciles seamlessly without duplicate messages once connectivity returns.',
          de: articlesDe['architecture-that-survives-growth'].sections[2].body,
          zh: articlesZh['architecture-that-survives-growth'].sections[2].body,
        },
        spec: {
          overline: {
            ru: 'Конвейер доставки сообщений без дублей (Flutter + Go)',
            en: 'Idempotent message delivery pipeline (Flutter + Go)',
            de: articlesDe['architecture-that-survives-growth'].sections[2].spec.overline,
            zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.overline,
          },
          flow: [
            {
              ru: 'Локальная очередь',
              en: 'Queued Locally',
              de: articlesDe['architecture-that-survives-growth'].sections[2].spec.flow[0],
              zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.flow[0],
            },
            {
              ru: 'WebSocket + ID',
              en: 'WebSocket + ID',
              de: articlesDe['architecture-that-survives-growth'].sections[2].spec.flow[1],
              zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.flow[1],
            },
            {
              ru: 'Запись в Postgres',
              en: 'Postgres Commit',
              de: articlesDe['architecture-that-survives-growth'].sections[2].spec.flow[2],
              zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.flow[2],
            },
            {
              ru: 'Статус прочитано',
              en: 'Read Receipt',
              de: articlesDe['architecture-that-survives-growth'].sections[2].spec.flow[3],
              zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.flow[3],
            },
          ],
          metrics: [
            {
              label: {
                ru: 'Транспорт',
                en: 'Transport',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[0].label,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[0].label,
              },
              value: {
                ru: 'Go 1.23 + WebSocket',
                en: 'Go 1.23 + WebSocket',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[0].value,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[0].value,
              },
            },
            {
              label: {
                ru: 'Хранение',
                en: 'Persistence',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[1].label,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[1].label,
              },
              value: {
                ru: 'PostgreSQL 16 + Redis 7',
                en: 'PostgreSQL 16 + Redis 7',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[1].value,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[1].value,
              },
            },
            {
              label: {
                ru: 'Медиафайлы',
                en: 'Media Layer',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[2].label,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[2].label,
              },
              value: {
                ru: 'Изолированный контур MinIO S3',
                en: 'Isolated MinIO S3 bucket',
                de: articlesDe['architecture-that-survives-growth'].sections[2].spec.metrics[2].value,
                zh: articlesZh['architecture-that-survives-growth'].sections[2].spec.metrics[2].value,
              },
            },
          ],
        },
        code: {
          overline: {
            ru: 'Идемпотентная фиксация сообщения без дублей при обрыве сети',
            en: 'Idempotent message commit across WebSocket reconnects',
            de: articlesDe['architecture-that-survives-growth'].sections[2].code.overline,
            zh: articlesZh['architecture-that-survives-growth'].sections[2].code.overline,
          },
          lang: 'Go 1.23 · pgx/v5',
          snippet: `const insertMsgSQL = \`
  INSERT INTO messages (chat_id, sender_id, client_msg_id, ciphertext, nonce)
  VALUES ($1, $2, $3, $4, $5)
  ON CONFLICT (sender_id, client_msg_id) DO UPDATE
    SET client_msg_id = EXCLUDED.client_msg_id
  RETURNING id, created_at;\``,
        },
      },
      {
        title: {
          ru: 'Скучный порядок на старте даёт свободу для смелых решений',
          en: 'Early structural discipline buys creative freedom later',
          de: articlesDe['architecture-that-survives-growth'].sections[3].title,
          zh: articlesZh['architecture-that-survives-growth'].sections[3].title,
        },
        body: {
          ru: 'Со стороны может показаться, что строгая типизация в `TypeScript` и `Dart`, выверенные схемы данных и продуманные URL сковывают руки и тормозят старт. На деле всё ровно наоборот: когда фундамент предсказуем и ничего не разваливается от случайного чиха, у тебя освобождается голова для главного: выразительного дизайна, тонких микровзаимодействий и живого смысла продукта.\n\nИменно поэтому я одинаково трепетно отношусь и к тому, как падает свет на пиксель в шейдере, и к тому, как названы поля в словаре контента или таблице базы данных. Для пользователя это в итоге складывается в одно простое ощущение: вещь сделана крепко, с уважением и надолго.',
          en: 'From the outside, strict `TypeScript` and `Dart` schemas, deliberate URL trees, and clean service boundaries can look like slow formalism. In practice, they do the exact opposite: when your foundation doesn’t crack under minor changes, your mind stays free to focus on art direction, tactile micro-interactions, and product clarity.\n\nThat is why I care just as much about how light falls across a shader edge as how a content dictionary or database table is keyed. Visitors never inspect those internals directly; they simply feel that the product is solid, fast, and built with respect.',
          de: articlesDe['architecture-that-survives-growth'].sections[3].body,
          zh: articlesZh['architecture-that-survives-growth'].sections[3].body,
        },
      },
    ],
  },
]

export const dictionary = {
  ru: {
    nav: { home: 'Главная', work: 'Работы', about: 'Обо мне', journal: 'Блог', contact: 'Контакты' },
    hero: {
      kicker: 'Web & Mobile разработчик полного цикла',
      title: ['САЙТЫ И МОБИЛЬНЫЕ ПРОДУКТЫ', 'С ИНЖЕНЕРНЫМ ХАРАКТЕРОМ'],
      text: 'Соединяю продуктовую логику, арт-дирекшн и чистый код в единую систему, от выразительных веб-платформ под ключ до кроссплатформенных приложений.',
      work: 'Смотреть веб-проекты',
      mobileCta: 'Мобильные продукты',
      contact: 'Обсудить задачу',
      available: 'Открыт для новых проектов',
    },
    featured: { label: 'Избранный проект', open: 'Открыть сайт', case: 'Смотреть кейс' },
    work: {
      eyebrow: 'Портфолио',
      intro: 'Три запущенных веб-проекта (включая эту 3D-платформу), многостраничная экосистема в разработке и два собственных мобильных продукта без вымышленных кейсов.',
      showcaseAction: 'Открыть сайт',
      showcase: [
        { id: 'titov-production', title: 'TITOV PRODUCTION', type: 'Музыкальный продюсер, 2026', description: 'Многостраничная digital-сцена с музыкой, видео, фотографиями, услугами и двумя языками.', url: 'https://titovmusprod.ru/', cover: '/titov-production.jpg?v=3' },
        { id: 'head-line', title: 'HEAD LINE', type: 'Барбершоп, Санкт-Петербург', description: 'Сайт услуг с каталогом, работами мастеров, отзывами, контактами и интеграцией онлайн-записи.', url: 'https://headlinespb.ru/', cover: '/head-line.jpg?v=2', preview: '/head-line-preview.mp4?v=2', poster: '/head-line-preview.jpg?v=2' },
        { id: 'sergey-abramyan', title: 'СЕРГЕЙ АБРАМЯН', type: 'Музыкант, психолог, тренер · В разработке', description: 'Персональная многостраничная система, объединяющая консультации, публичность и музыкальный проект ARAVEN.', url: '', cover: '/sergey-abramyan-araven.webp' },
        { id: 'engineering-portfolio', title: 'ANDREW ROMANOV STUDIO', type: 'Инженерная 3D-платформа разработчика, 2026', description: 'Двуязычная веб-платформа на React 19 и OGL WebGL: 6 процедурных 3D-сцен 60 FPS, синхронный конструктор брифа и генератор PDF.', url: 'https://github.com/andrewcaulaincourt', cover: '/portfolio-platform.jpg?v=3' },
      ],
    },
    mobile: {
      cards: [
        {
          title: 'MindFlow', type: 'ADAPTIVE WELLNESS', status: 'В активном R&D',
          description: 'Кроссплатформенное приложение адаптивных звуковых сессий для фокуса, отдыха и сна: 4-слойный FLAC-движок 48 кГц на Swift и Kotlin, процедурные практики на Flutter и офлайн-модель SceneIntent AI (Core ML / LiteRT).',
          features: ['Клиент: Flutter 3.38.4, Dart 3.10.4+, Feature-first, ValueNotifier, CustomPainter', 'Аудио 48 kHz FLAC: Swift (AVAudioEngine) и Kotlin (AudioTrack PCM DSP, ExoPlayer)', 'SceneIntent AI: Python/Keras → Core ML (iOS) и LiteRT (Android), Privacy-first'],
          tags: ['Flutter / Dart', 'Swift / AVAudioEngine', 'Kotlin / AudioTrack', 'Core ML & LiteRT', '48 kHz FLAC', 'Python'],
        },
        {
          title: 'Messenger', type: 'PRIVATE COMMUNICATION', status: 'MVP / RC Foundation',
          description: 'Защищённый кроссплатформенный мессенджер: клиент на Flutter/Riverpod с криптоконтуром X25519/AES-GCM, нативной защитой экрана и сервером на Go 1.23 с PostgreSQL 16.',
          features: ['Клиент: Flutter / Dart 3.10+, Riverpod, Swift Liquid Glass, Kotlin FLAG_SECURE', 'Backend: Go 1.23 (net/http, pgx/v5), WebSocket, 23 SQL-миграции PostgreSQL 16', 'Защита и Ops: X25519 / AES-256-GCM, Redis 7, MinIO S3, Docker, Prometheus'],
          tags: ['Flutter / Riverpod', 'Go 1.23', 'PostgreSQL 16', 'WebSocket', 'X25519 / AES-GCM', 'Redis 7 / MinIO'],
        },
      ],
    },
    services: {
      label: 'Что я делаю', title: 'Продукт как единая инженерная система',
      items: [
        ['01', 'Арт-дирекшн и архитектура смыслов', 'Формулирую продуктовую логику, сценарии аудиторий и визуальный характер, который выделяет проект среди шаблонных решений.'],
        ['02', 'UX/UI и дизайн-система', 'Проектирую адаптивные интерфейсы, интерактивные прототипы и единые дизайн-токены без разрыва между макетом и кодом.'],
        ['03', 'Разработка: Web, Mobile и Backend', 'Пишу чистый production-код: быстрые сайты и 3D WebGL-сцены на React/TS, кроссплатформенные приложения на Flutter со Swift/Kotlin-модулями и серверы на Go.'],
        ['04', 'Запуск, инфраструктура и развитие', 'Разворачиваю проект в бою (домен, Docker, БД), настраиваю техническое SEO и аналитику, передаю 100% кода и сопровождаю рост продукта.'],
      ],
    },
    about: {
      pageTitle: 'Андрей Романов — Разработчик Web & Mobile',
      pageIntro: 'Андрей Романов — разработчик цифровых продуктов полного цикла (Санкт-Петербург): от архитектуры смыслов и дизайн-системы до чистого кода на React, 3D WebGL, Flutter и Go.',
      scene: {
        heroOverline: 'Андрей Романов · Web & Mobile разработчик полного цикла',
        heroTitle: ['СОЗДАЮ САЙТЫ', 'И МОБИЛЬНЫЕ', 'ПРОДУКТЫ'],
        heroPrimary: 'Исследовать путь',
        heroSecondary: 'Обсудить задачу',
        scrollHint: 'Скролл по этапам',
        exploreAction: 'К первому этапу',
        nextStage: 'Следующий этап',
        toProducts: 'К технологиям',
        readFull: 'Читать историю',
        closePanel: 'Закрыть',
        prevStory: 'Назад',
        nextStory: 'Далее',
        stageWord: 'Этап',
        stages: [
          {
            systemTag: 'КОНТЕНТ, ДИЗАЙН И СТРУКТУРА',
            formState: 'Архитектура',
            thesis: 'Работая помощником директора в «Евротехнике», взял на себя перезапуск корпоративного сайта: разработал фирменный знак, систематизировал каталог техники и обновил визуальную систему. Проектируя страницы в связке с разработчицей, увидел, как структура, дизайн и код работают как единый механизм, и погрузился в веб-разработку.',
            highlights: [
              'Логотип, архитектура каталога и визуальное обновление платформы',
              'Формулирование продуктовых ТЗ и прямая работа в связке с кодом',
              'Переход от курсов Академии TOP к системному самообучению по документации',
            ],
          },
          {
            systemTag: 'УПРАВЛЕНИЕ ПРОЕКТАМИ И КОМАНДА',
            formState: 'Синхронизация',
            thesis: 'Почти год вёл коммерческие продукты как project-менеджер внутри IT-команды Black Mesa IT: от сбора требований и декомпозиции до тестирования и релиза заказчику. Параллельно изучал программирование с наставником и выработал двойную оптику: смотреть на систему одновременно глазами менеджера и инженера.',
            highlights: [
              'Полный цикл поставки внутри IT-команды: бриф, ТЗ, спринты и QA',
              'Синхронизация дизайна и разработки с учётом технических ограничений',
              'Индивидуальное менторство по алгоритмам и архитектуре кода',
            ],
          },
          {
            systemTag: '09.03.01 ПРОГРАММНАЯ ИНЖЕНЕРИЯ',
            formState: 'Инженерная база',
            thesis: 'Весной 2025 года перешёл к самостоятельной коммерческой практике и выпустил первый сайт под ключ в одних руках. Чтобы опереть прикладной опыт на фундаментальную инженерную базу, летом сдал вступительные экзамены и поступил на бюджет направления 09.03.01 «Информатика и вычислительная техника».',
            highlights: [
              'Первый коммерческий релиз полного цикла: от структуры до боевого домена',
              'Бюджет РГПУ им. А. И. Герцена (ИИТиТО, направление 09.03.01)',
              'Профиль: разработка ПО и технологии обработки больших данных',
            ],
          },
          {
            systemTag: 'WEB, FLUTTER, AI AUDIO И GO',
            formState: 'Экосистема',
            thesis: 'Совмещаю профильную учёбу с запуском клиентских веб-платформ и разработкой собственных приложений. В продакшене работают TITOV PRODUCTION и HEAD LINE, в разработке находится персональная экосистема ARAVEN, а в мобильном R&D развиваются адаптивный аудиопродукт MindFlow и защищённый мессенджер на Flutter + Go.',
            highlights: [
              'Веб-проекты: TITOV PRODUCTION и HEAD LINE (live), ARAVEN (в работе)',
              'MindFlow: 4-слойный FLAC-движок 48 кГц и SceneIntent AI (Core ML / LiteRT)',
              'Защищённый кроссплатформенный Messenger на Flutter + Go 1.23',
            ],
          },
        ],
      },
      timelineLabel: 'Инженерный путь',
      timeline: [
        ['01', 'Точка входа', '«Евротехника»: перезапуск корпоративного сайта',
          'Отправной точкой стала работа помощником директора в компании «Евротехника», где я взял на себя обновление устаревшего корпоративного сайта. Платформе требовались понятная структура каталога, актуальная подача техники и современный визуальный порядок.\n\n' +
          'Я разработал новый логотип, собрал и систематизировал технические характеристики оборудования, подготовил фотоматериалы и пересобрал логику ключевых разделов. В результате сайт перестал быть формальной визиткой и заработал как ясный рабочий инструмент для клиентов.\n\n' +
          'Программную часть вела профильная разработчица, а я отвечал за продуктовую постановку: проектировал структуру страниц, определял сценарии подачи контента и переводил задачи бизнеса на язык конкретных технических требований.\n\n' +
          'Именно на стыке смыслов, интерфейса и вёрстки появился устойчивый интерес к инженерии. После трёх месяцев базового курса в Академии TOP я перешёл на более глубокое самостоятельное обучение по официальной документации, технической литературе и разбору реального кода.'],
        ['02', 'IT-команда', 'Black Mesa IT: цикл разработки изнутри',
          'Следующим шагом стала позиция project-менеджера в IT-компании Black Mesa IT, где я почти год вёл коммерческие цифровые проекты внутри профильной команды. Я отвечал за прямой контакт с заказчиками, фиксацию требований, планирование этапов, контроль качества и финальную сдачу релизов.\n\n' +
          'Ежедневная работа внутри продакшена показала весь инженерный конвейер без прикрас: как формулировать однозначные ТЗ, декомпозировать крупную архитектуру на предсказуемые итерации и удерживать баланс между визуальными амбициями, сроками и ограничениями стека.\n\n' +
          'Параллельно с управлением проектами я системно изучал программирование вместе с выделенным внутри компании наставником Антоном и разбирал архитектурные паттерны, отладку и чистую организацию модулей.\n\n' +
          'Этот этап соединил две компетенции, которые редко встречаются отдельно: умение выстроить прозрачный процесс для заказчика и способность самому спроектировать и написать техническое решение без посредников.'],
        ['03', '2025 / ВУЗ', 'Коммерческая практика и РГПУ им. А. И. Герцена',
          'Весной 2025 года, завершив работу в Black Mesa IT, я сфокусировался на собственной инженерной практике и перешёл к формату прямой работы с заказчиками без аккаунт-менеджеров и передачи макетов по цепочке.\n\n' +
          'Первым самостоятельным коммерческим запуском под ключ стала веб-платформа петербургского барбершопа HEAD LINE: от архитектуры каталога услуг и портфолио мастеров до живого видео на первом экране и интеграции онлайн-записи. Полный цикл в одних руках окончательно закрепил выбор профессии разработчика.\n\n' +
          'Чтобы подкрепить коммерческую практику строгой компьютерной и математической базой, летом 2025 года я сдал вступительные испытания и поступил на бюджет в Институт информационных технологий и технологического образования РГПУ им. А. И. Герцена.\n\n' +
          'Сейчас я учусь на направлении 09.03.01 «Информатика и вычислительная техника» (профиль «Технологии разработки программного обеспечения и обработки больших данных»), напрямую перенося алгоритмическую и архитектурную базу в рабочие проекты.'],
        ['04', 'Сейчас / R&D', 'Веб-платформы полного цикла и мобильный R&D',
          'Сегодня я совмещаю обучение в университете с коммерческой веб-разработкой полного цикла и созданием двух собственных кроссплатформенных продуктов. Каждая задача, от концепции и дизайн-системы до деплоя и SEO, решается как единая инженерная система.\n\n' +
          'В продакшене работают двуязычная цифровая сцена музыкального продюсера TITOV PRODUCTION с кастомным Web Audio плеером и сервисная платформа петербургского барбершопа HEAD LINE; в активной разработке находится многостраничная персональная экосистема музыканта, психолога и тренера Сергея Абрамяна (ARAVEN).\n\n' +
          'Флагманский собственный R&D-продукт: кроссплатформенное приложение адаптивных звуковых сессий MindFlow. Его ядро образует покадровый четырёхслойный транспорт 24-bit / 48 kHz FLAC (drone, pad, texture, pulse) на Swift и Kotlin, а локальная нейросеть SceneIntent AI (Core ML и LiteRT) оценивает время суток, фазу светового дня, движение устройства и опциональные данные сна и пульса, в реальном времени управляя балансом слоёв, фильтрацией и реверберацией без синтетической генерации музыки.\n\n' +
          'Параллельно развивается защищённый кроссплатформенный мессенджер на связке Flutter + Go 1.23 (X25519/AES-256-GCM, WebSocket, PostgreSQL 16, Redis 7, MinIO).'],
      ],
      productsTitle: 'СОБСТВЕННЫЕ ПРОДУКТЫ В РАБОТЕ',
      productsIntro: 'Два кроссплатформенных приложения, где я отвечаю за продуктовую логику, дизайн-систему, нативные модули и серверную архитектуру.',
      products: [
        { code: 'ADAPTIVE WELLNESS', title: 'MindFlow', status: 'В активном R&D', role: 'Автор идеи, Product, Flutter & Native DSP / AI', text: 'Приложение адаптивных звуковых сессий для фокуса, отдыха и сна: четырёхслойный строгий транспорт 48 кГц FLAC (drone, pad, texture, pulse) на Swift и Kotlin, 5 визуальных практик на Flutter и локальная нейросеть SceneIntent AI на Core ML и LiteRT.', tags: ['Flutter 3.38 / Dart 3.10+', '4 стема · 48 kHz FLAC', 'Swift / AVAudioEngine', 'Kotlin / AudioTrack DSP', 'Core ML & LiteRT', '152 автотеста'] },
        { code: 'PRIVATE COMMUNICATION', title: 'Messenger', status: 'MVP / RC Foundation', role: 'Product, Flutter & Go Full-stack', text: 'Защищённый кроссплатформенный мессенджер: клиент на Flutter/Riverpod с криптоконтуром X25519/AES-256-GCM, Swift/Kotlin модулями защиты экрана и сервером на Go 1.23 (WebSocket, 23 миграции PostgreSQL 16, Redis 7, MinIO).', tags: ['Flutter / Riverpod', 'Go 1.23 · WebSocket', 'PostgreSQL 16 (23 мигр.)', 'X25519 / AES-256-GCM', 'Redis 7 · MinIO S3', 'Swift & Kotlin Security'] },
      ],
      toolkitLabel: 'Инженерный контур',
      toolGroups: [
        {
          code: 'WEB & SHADERS',
          title: 'Фронтенд-архитектура и шейдеры',
          text: 'Проектирую модульный UI без лишних абстракций: строгие контракты TypeScript, собственные GLSL-шейдеры на OGL и синхронная хореография скролла 60 FPS.',
          items: ['TypeScript / React', 'HTML5 / CSS3', 'WebGL / GLSL Shaders', 'Web Audio / 60 FPS UI'],
        },
        {
          code: 'MOBILE & NATIVE',
          title: 'Feature-first клиенты и нативный DSP',
          text: 'Сочетаю декларативный UI на Flutter с низкоуровневыми мостами Platform Channels к системным аудиодвижкам, криптографии и моделям локального инференса.',
          items: ['Flutter 3.38+ / Dart 3.10+', 'Riverpod / ValueNotifier / CustomPainter', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT'],
        },
        {
          code: 'BACKEND & DATA',
          title: 'Go-сервисы и схемы данных',
          text: 'Пишу чистые HTTP и WebSocket-сервисы на Go со строгим разделением слоёв, версионированными SQL-миграциями, кешированием в Redis и наблюдаемостью.',
          items: ['Go 1.23 / REST API', 'WebSocket Realtime', 'PostgreSQL 16 / Redis 7', 'MinIO S3 / Docker'],
        },
        {
          code: 'PRODUCT & LAUNCH',
          title: 'Дизайн-система и инженерная дисциплина',
          text: 'Веду продукт от первых токенов типографики и сетки в Figma до CI-проверок, аудита производительности и аккуратной передачи документации.',
          items: ['UX/UI & Дизайн-системы', 'Figma & Прототипы', 'Техническое SEO и аналитика', 'Git / CI / Прямой хендовер'],
        },
      ],
    },
    journal: { label: 'Блог', title: 'Заметки о коде и продуктах', sub: 'Разборы реальных проектов, архитектурных решений и логики движения в интерфейсах.', all: 'Все публикации', read: 'Читать' },
    faq: {
      label: 'FAQ',
      title: 'Ответы на часто задаваемые вопросы',
      sub: 'Коротко и по делу о процессе работы, сроках, стоимости, технологиях и поддержке после запуска.',
      askLink: 'Задать свой вопрос',
      asideStatus: 'Прямая связь с разработчиком',
      asideTitle: 'Не нашли нужный ответ или задача нестандартная?',
      asideText: 'Напишите мне в Telegram в свободной форме. Разберём вводные, я оценю сроки и предложу оптимальную архитектуру.',
      asideFacts: [
        'Ответ и первичная оценка сроков — за 1 рабочий день',
        'Официальный договор, поэтапная оплата (чеки НПД) и NDA',
        'Живой staging-превью на каждом этапе разработки',
      ],
      asideCta: 'Написать в Telegram',
      items: [
        [
          'Как строится работа над проектом от старта до запуска?',
          'Двигаемся понятными этапами: сначала фиксируем задачу, структуру и сценарии, затем собираем визуальную концепцию и дизайн-макеты, после чего переходим к чистой разработке, тестированию на реальных устройствах и запуску на вашем домене. На каждом шаге вы видите живой промежуточный результат.',
        ],
        [
          'Сколько времени занимает разработка сайта или приложения?',
          'Выразительный лендинг или небольшой имиджевый сайт обычно занимает от 2 до 3 недель. Многостраничная веб-платформа с анимацией, двумя языками и интеграциями требует от 4 до 6 недель. Сроки по мобильным продуктам на Flutter оцениваются индивидуально после разбора сценариев и архитектуры.',
        ],
        [
          'Можно ли прийти только с идеей, без готового ТЗ и дизайна?',
          'Да, большинство проектов начинается именно так. Я помогаю сформулировать продуктовую логику, продумать структуру страниц, подготовить визуальную концепцию и довести всё до рабочего кода в одних руках, без потери смысла между дизайнером и разработчиком.',
        ],
        [
          'От чего зависит стоимость и как устроена оплата?',
          'Бюджет зависит от объёма страниц или экранов, сложности интерактивной графики, количества языковых версий и нужных интеграций (онлайн-запись, формы, аналитика, серверная часть). Оплата делится на прозрачные этапы по мере готовности ключевых блоков работы.',
        ],
        [
          'Как юридически оформляется сотрудничество, чеки и NDA?',
          'Работаю официально в статусе плательщика НПД (самозанятый): перед стартом фиксируем объём работ, этапы и сроки в договоре, а при необходимости подписываем соглашение о неразглашении (NDA). Оплата проводится безналично по этапам за принятый результат с формированием официальных чеков для физлиц, ИП и юридических лиц.',
        ],
        [
          'На каких технологиях создаются проекты и кому принадлежит код?',
          'Для веба использую современный стек (TypeScript, React, адаптивный CSS, WebGL и шейдеры для сложной графики), для мобильных и кроссплатформенных продуктов работаю на Flutter, Dart, Swift, Kotlin и Go. После завершения проекта весь исходный код и доступы полностью переходят вам.',
        ],
        [
          'Что происходит после релиза, есть ли поддержка и развитие?',
          'После запуска я проверяю индексацию, скорость загрузки, аналитику и корректность работы форм на всех устройствах. Остаюсь на связи для технической поддержки, точечных обновлений и дальнейшего развития продукта по мере роста вашего бизнеса.',
        ],
      ],
    },
    contact: {
      label: 'Контакты',
      intro: 'Опишите задачу в нескольких предложениях. Я изучу вводные и отвечу в Telegram.',
      available: 'Открыт для новых проектов',
      submit: 'Скопировать бриф и открыть Telegram',
      sent: 'Бриф скопирован, вставьте его в сообщение Telegram.',
      required: 'Заполните имя, контакт и описание проекта.',
    },
    footer: {
      status: 'Открыт для новых проектов, ответ в течение дня',
      actionLines: ['ДАВАЙТЕ ОБСУДИМ', 'ВАШ ПРОЕКТ'],
      lead: 'Напишите в Telegram в свободной форме или заполните короткий бриф, чтобы предметно оценить сроки и архитектуру решения.',
      telegramBtn: 'Написать в Telegram',
      briefBtn: 'Заполнить бриф',
      copied: 'Номер скопирован',
      tagline: 'Разработчик веб-сайтов и мобильных приложений полного цикла: React, 3D WebGL, Flutter (iOS/Android) и Go.',
      navCol: 'Разделы',
      workCol: 'Проекты',
      connectCol: 'Связь',
      webLink: 'Веб-проекты',
      mobileLink: 'Мобильные продукты',
      briefLink: 'Короткий бриф на проект',
      backToTop: 'Наверх',
      rights: 'Все права защищены.',
      copyright: 'Дизайн и разработка: Андрей Романов',
    },
    common: { menu: 'Меню', close: 'Закрыть', back: 'Назад', language: 'Язык', next: 'Далее', published: 'Опубликовано', notFound: 'Страница не найдена', home: 'На главную' },
  },
  en: {
    nav: { home: 'Home', work: 'Work', about: 'About', journal: 'Journal', contact: 'Contact' },
    hero: {
      kicker: 'Full-cycle Web & Mobile engineering',
      title: ['WEBSITES AND MOBILE PRODUCTS', 'ENGINEERED WITH CHARACTER'],
      text: 'I unite product logic, art direction, and clean code into one coherent system, from bespoke web platforms to cross-platform applications.',
      work: 'Explore web work',
      mobileCta: 'Mobile products',
      contact: 'Start a project',
      available: 'Available for new projects',
    },
    featured: { label: 'Featured project', open: 'Visit website', case: 'View case study' },
    work: {
      eyebrow: 'Portfolio',
      intro: 'Three live web builds—including this 3D platform—a multi-role ecosystem in development, and two independent cross-platform mobile products with zero fictional case studies.',
      showcaseAction: 'Visit website',
      showcase: [
        { id: 'titov-production', title: 'TITOV PRODUCTION', type: 'Music producer, 2026', description: 'A multi-page digital stage combining music, video, photography, services, and two languages.', url: 'https://titovmusprod.ru/', cover: '/titov-production.jpg?v=3' },
        { id: 'head-line', title: 'HEAD LINE', type: 'Barbershop, Saint Petersburg', description: 'A service website with a catalog, barber work, reviews, contacts, and online booking integration.', url: 'https://headlinespb.ru/', cover: '/head-line.jpg?v=2', preview: '/head-line-preview.mp4?v=2', poster: '/head-line-preview.jpg?v=2' },
        { id: 'sergey-abramyan', title: 'SERGEY ABRAMYAN', type: 'Musician, psychologist, coach · In development', description: 'A multi-page personal system connecting consulting, public presence, and the ARAVEN music project.', url: '', cover: '/sergey-abramyan-araven.webp' },
        { id: 'engineering-portfolio', title: 'ANDREW ROMANOV STUDIO', type: 'Developer 3D WebGL platform, 2026', description: 'A bilingual React 19 & OGL WebGL platform featuring 6 procedural 60 FPS 3D stages, a synced brief builder, and a client PDF engine.', url: 'https://github.com/andrewcaulaincourt', cover: '/portfolio-platform.jpg?v=3' },
      ],
    },
    mobile: {
      cards: [
        {
          title: 'MindFlow', type: 'ADAPTIVE WELLNESS', status: 'Active R&D',
          description: 'A cross-platform app for adaptive focus, rest, and sleep sessions: a 4-layer 48 kHz FLAC engine in Swift and Kotlin, procedural Flutter practices, and offline SceneIntent AI (Core ML / LiteRT).',
          features: ['Client: Flutter 3.38.4, Dart 3.10.4+, Feature-first, ValueNotifier, CustomPainter', '48 kHz FLAC Audio: Swift (AVAudioEngine) & Kotlin (AudioTrack PCM DSP, ExoPlayer)', 'SceneIntent AI: Python/Keras → Core ML (iOS) & LiteRT (Android), Privacy-first'],
          tags: ['Flutter / Dart', 'Swift / AVAudioEngine', 'Kotlin / AudioTrack', 'Core ML & LiteRT', '48 kHz FLAC', 'Python'],
        },
        {
          title: 'Messenger', type: 'PRIVATE COMMUNICATION', status: 'MVP / RC Foundation',
          description: 'A privacy-focused cross-platform messenger: a Flutter/Riverpod client with an X25519/AES-GCM crypto layer, native screen protection, and a Go 1.23 + PostgreSQL 16 backend.',
          features: ['Client: Flutter / Dart 3.10+, Riverpod, Swift Liquid Glass, Kotlin FLAG_SECURE', 'Backend: Go 1.23 (net/http, pgx/v5), WebSocket, 23 PostgreSQL 16 migrations', 'Security & Ops: X25519 / AES-256-GCM, Redis 7, MinIO S3, Docker, Prometheus'],
          tags: ['Flutter / Riverpod', 'Go 1.23', 'PostgreSQL 16', 'WebSocket', 'X25519 / AES-GCM', 'Redis 7 / MinIO'],
        },
      ],
    },
    services: {
      label: 'What I do', title: 'Product as one unified engineering system',
      items: [
        ['01', 'Art direction & product framing', 'Defining product logic, audience pathways, and a distinct visual identity that sets the project apart from generic templates.'],
        ['02', 'UX/UI & design systems', 'Designing responsive flows, interactive prototypes, and shared design tokens with zero translation loss into code.'],
        ['03', 'Web, Mobile & Backend engineering', 'Writing clean production code across React/TS & 3D WebGL frontends, cross-platform Flutter apps with Swift/Kotlin bridges, and Go backend services.'],
        ['04', 'Deployment, SEO & evolution', 'Shipping to production (domains, Docker, databases), wiring technical SEO and analytics, transferring 100% code ownership, and supporting growth.'],
      ],
    },
    about: {
      pageTitle: 'About | Web & Mobile engineering',
      pageIntro: 'I design and engineer full-cycle digital products, from content architecture and visual systems to clean production code in React, Flutter, and Go, uniting IT project delivery, Computer Science foundations, and live launches.',
      scene: {
        heroOverline: 'Andrew Romanov, Full-cycle Web & Mobile engineering',
        heroTitle: ['I BUILD WEBSITES', 'AND MOBILE', 'PRODUCTS'],
        heroPrimary: 'Explore the path',
        heroSecondary: 'Start a project',
        scrollHint: 'Scroll through stages',
        exploreAction: 'First stage',
        nextStage: 'Next stage',
        toProducts: 'Tech stack',
        readFull: 'Read story',
        closePanel: 'Close',
        prevStory: 'Previous',
        nextStory: 'Next',
        stageWord: 'Stage',
        stages: [
          {
            systemTag: 'CONTENT, DESIGN & STRUCTURE',
            formState: 'Architecture',
            thesis: 'While working as an assistant director at Evrotekhnika, I led a complete overhaul of the corporate website: creating a brand mark, structuring the equipment catalog, and rebuilding its visual hierarchy. Shaping specs alongside the engineer showed me how structure, design, and code operate as one system, sparking my path into software.',
            highlights: [
              'Brand mark, structured catalog, and visual system overhaul',
              'Authoring page specifications in direct collaboration with engineering',
              'Moving from TOP Academy courses to documentation-driven self-study',
            ],
          },
          {
            systemTag: 'PROJECT DELIVERY & TEAM FLOW',
            formState: 'Synchronization',
            thesis: 'Spent nearly a year as a project manager inside the Black Mesa IT team, guiding commercial software from client discovery and scoping through QA and production release. Alongside daily delivery, I studied programming with an internal mentor and learned to view every product simultaneously as a manager and an engineer.',
            highlights: [
              'End-to-end delivery inside an IT team: scoping, sprints, and QA',
              'Aligning UX/UI ambition with real engineering constraints',
              'Dedicated one-on-one mentorship in programming and code structure',
            ],
          },
          {
            systemTag: '09.03.01 SOFTWARE & BIG DATA',
            formState: 'CS Foundation',
            thesis: 'In spring 2025, I moved into independent commercial engineering and shipped my first solo website end-to-end. To ground practical work in rigorous computer science fundamentals, I passed entrance exams that summer and earned a state-funded seat in Computer Science & Engineering (09.03.01).',
            highlights: [
              'First solo commercial web launch from architecture to live domain',
              'State-funded seat at Herzen University (09.03.01 Computer Science)',
              'Track: Software Engineering & Big Data Processing Technologies',
            ],
          },
          {
            systemTag: 'WEB, FLUTTER, AI AUDIO & GO',
            formState: 'Ecosystem',
            thesis: 'Combining university Computer Science studies with full-cycle client web platforms and independent mobile R&D. TITOV PRODUCTION and HEAD LINE run live in production, the multi-role ARAVEN platform is in active development, and mobile R&D spans MindFlow and a privacy-focused Flutter + Go messenger.',
            highlights: [
              'Web platforms: TITOV PRODUCTION & HEAD LINE (live), ARAVEN (in progress)',
              'MindFlow: 4-stem 48 kHz FLAC engine & SceneIntent AI (Core ML / LiteRT)',
              'Cross-platform Messenger on Flutter + Go 1.23 (X25519 / WebSocket)',
            ],
          },
        ],
      },
      timelineLabel: 'Engineering path',
      timeline: [
        ['01', 'Entry point', 'Evrotekhnika: corporate website overhaul',
          'My path into engineering started while working as an assistant director at Evrotekhnika, where I took ownership of revitalizing an outdated corporate website. The platform needed clear catalog structure, accurate technical presentation, and visual order.\n\n' +
          'I designed a new company mark, audited and structured technical equipment specs, prepared product photography, and rebuilt the page hierarchy. What had been a static placeholder turned into a clear, functional commercial tool.\n\n' +
          'Code changes were implemented by the original web developer while I owned product framing: defining page layouts, user scenarios, and concrete technical specifications.\n\n' +
          'Seeing business logic, visual hierarchy, and code converge into a working system sparked a lasting commitment to engineering. After three months in a foundational course at TOP Academy, I transitioned to rigorous self-directed study through official documentation, technical literature, and hands-on builds.'],
        ['02', 'IT team', 'Black Mesa IT: product delivery from within',
          'Next, I joined Black Mesa IT as a project manager, spending nearly a year leading digital products inside a dedicated engineering team. I handled direct client communication, requirement scoping, milestone planning, quality assurance, and production handoff.\n\n' +
          'Operating inside daily engineering delivery revealed the full software lifecycle: writing unambiguous specifications, breaking complex systems into predictable milestones, and balancing visual ambition against timelines and stack trade-offs.\n\n' +
          'Alongside project delivery, I studied programming systematically with Anton, an internal mentor who helped me sharpen my grasp of software logic, debugging, and modular architecture.\n\n' +
          'That year united two perspectives that rarely sit in one person: the discipline to run a transparent milestone process for clients and the engineering skill to architect and ship the code directly.'],
        ['03', '2025 / CS', 'Independent practice & Herzen University CS',
          'In April 2025, after wrapping up my tenure at Black Mesa IT, I focused squarely on independent engineering, working directly with founders and businesses with zero agency middlemen.\n\n' +
          'My first solo end-to-end commercial launch was the web platform for Saint Petersburg barbershop HEAD LINE, spanning service catalog architecture, barber portfolios, live hero video, and online booking integration. Delivering the entire stack single-handedly solidified my path as a full-time developer.\n\n' +
          'To pair commercial speed with strong computer science and data fundamentals, I applied in summer 2025 to the Institute of Information Technology and Technological Education at Herzen State Pedagogical University.\n\n' +
          'I passed the entrance examinations and earned a state-funded place in 09.03.01 Computer Science and Engineering (Software Development and Big Data Processing Technologies), applying architectural theory directly to production builds.'],
        ['04', 'Present / R&D', 'Full-cycle web platforms & mobile R&D',
          'Today I combine Computer Science studies with full-cycle commercial web engineering and two independent cross-platform products. Every engagement, from initial product framing and design systems to deployment and technical SEO, is built as one cohesive system.\n\n' +
          'Live web platforms in production include the bilingual digital stage for music producer TITOV PRODUCTION with custom Web Audio playback and the HEAD LINE service platform, while the multi-role brand ecosystem for musician, psychologist, and coach Sergey Abramyan (ARAVEN) is in active development.\n\n' +
          'My flagship R&D product is MindFlow, a cross-platform app for adaptive focus, rest, and sleep sessions. Its core pairs a frame-accurate 4-stem 24-bit / 48 kHz FLAC transport (drone, pad, texture, pulse) in Swift and Kotlin with an on-device SceneIntent AI model (Core ML and LiteRT) that reads time of day, solar daylight phase, device motion, and opt-in sleep and heart-rate signals to modulate layer balance, filtering, and reverb in real time rather than generating synthetic audio.\n\n' +
          'In parallel, I am engineering a private cross-platform Messenger on Flutter + Go 1.23 (X25519/AES-256-GCM, WebSocket, PostgreSQL 16, Redis 7, MinIO).'],
      ],
      productsTitle: 'INDEPENDENT PRODUCTS IN R&D',
      productsIntro: 'Two cross-platform applications where I own product scenarios, design systems, native modules, and backend architecture.',
      products: [
        { code: 'ADAPTIVE WELLNESS', title: 'MindFlow', status: 'Active R&D', role: 'Creator, Product, Flutter & Native DSP / AI', text: 'An adaptive soundscape app for focus, rest, and sleep: a frame-accurate 4-stem 48 kHz FLAC transport (drone, pad, texture, pulse) in Swift and Kotlin, 5 procedural Flutter practices, and on-device SceneIntent AI via Core ML and LiteRT.', tags: ['Flutter 3.38 / Dart 3.10+', '4 Stems · 48 kHz FLAC', 'Swift / AVAudioEngine', 'Kotlin / AudioTrack DSP', 'Core ML & LiteRT', '152 Unit Tests'] },
        { code: 'PRIVATE COMMUNICATION', title: 'Messenger', status: 'MVP / RC Foundation', role: 'Product, Flutter & Go Full-stack', text: 'A privacy-focused cross-platform messenger: a Flutter/Riverpod client with X25519/AES-256-GCM envelopes, Swift/Kotlin screen-security bridges, and a Go 1.23 backend (WebSocket, 23 PostgreSQL 16 migrations, Redis 7, MinIO).', tags: ['Flutter / Riverpod', 'Go 1.23 · WebSocket', 'PostgreSQL 16 (23 migr.)', 'X25519 / AES-256-GCM', 'Redis 7 · MinIO S3', 'Swift & Kotlin Security'] },
      ],
      toolkitLabel: 'Engineering stack',
      toolGroups: [
        {
          code: 'WEB & SHADERS',
          title: 'Frontend architecture & shaders',
          text: 'Modular UI without bloated abstractions: strict TypeScript contracts, custom OGL GLSL shaders, and synchronized 60 FPS scroll choreography.',
          items: ['TypeScript / React', 'HTML5 / CSS3', 'WebGL / GLSL Shaders', 'Web Audio / 60 FPS UI'],
        },
        {
          code: 'MOBILE & NATIVE',
          title: 'Feature-first clients & native DSP',
          text: 'Pairing declarative Flutter UI with low-level Platform Channel bridges to native audio engines, cryptographic primitives, and local ML inference.',
          items: ['Flutter 3.38+ / Dart 3.10+', 'Riverpod / ValueNotifier / CustomPainter', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT'],
        },
        {
          code: 'BACKEND & DATA',
          title: 'Go services & data schemas',
          text: 'Writing clean HTTP and WebSocket services in Go with strict layer boundaries, versioned SQL migrations, Redis caching, and metrics.',
          items: ['Go 1.23 / REST API', 'WebSocket Realtime', 'PostgreSQL 16 / Redis 7', 'MinIO S3 / Docker'],
        },
        {
          code: 'PRODUCT & LAUNCH',
          title: 'Design systems & release discipline',
          text: 'Owning the workflow from optical typography tokens and Figma prototypes to CI checks, performance audits, and clean documentation handover.',
          items: ['UX/UI & Design Systems', 'Figma & Prototypes', 'Technical SEO & Analytics', 'Git / CI / Full Ownership'],
        },
      ],
    },
    journal: { label: 'Journal', title: 'Notes on code and products', sub: 'Breakdowns of real launches, architectural trade-offs, and purposeful interface motion.', all: 'All stories', read: 'Read story' },
    faq: {
      label: 'FAQ',
      title: 'Frequently asked questions',
      sub: 'Clear answers about workflow, timelines, pricing, technology choices, and post-launch support.',
      askLink: 'Ask a question',
      asideStatus: 'Direct engineer communication',
      asideTitle: 'Have a specific product challenge in mind?',
      asideText: 'Send a quick note on Telegram. I will review your goals, estimate timelines, and outline the right technical approach.',
      asideFacts: [
        'Initial reply and timeline estimate within 1 business day',
        'Written contract, milestone invoicing & NDA when needed',
        'Interactive live staging preview at every milestone',
      ],
      asideCta: 'Message on Telegram',
      items: [
        [
          'How does a project move from initial idea to launch?',
          'Work runs in clear milestones: first we align on goals, structure, and user flows, then craft the visual direction and interface layouts, followed by clean engineering, real-device QA, and deployment to your domain. You see tangible progress at every step.',
        ],
        [
          'How long does it take to build a website or mobile app?',
          'A focused landing page or brand showcase typically takes 2 to 3 weeks. A multi-page web platform with custom motion, bilingual support, and integrations takes around 4 to 6 weeks. Cross-platform Flutter applications are scoped individually based on features and backend complexity.',
        ],
        [
          'Can we start with just an idea and no formal spec or design?',
          'Yes, most collaborations begin that way. I help shape the product logic, structure the pages, establish the visual system, and engineer the production code end-to-end so nothing gets lost between design and development.',
        ],
        [
          'How are pricing and payments structured?',
          'Pricing depends on page or screen count, custom interactive visuals, localization needs, and integrations such as booking systems, forms, analytics, or backend APIs. Payments are split into transparent milestones tied to completed deliverables.',
        ],
        [
          'How are contracts, receipts, and confidentiality (NDA) handled?',
          'Collaborations are formalized under a written contract (registered self-employed / NPD tax status) defining scope, milestones, and schedule, with a mutual NDA signed upfront whenever required. Payments run cashlessly per approved milestone with official receipts issued for individuals and companies.',
        ],
        [
          'What tech stack do you use, and who owns the code?',
          'Web platforms are built with TypeScript, React, responsive CSS, and WebGL/GLSL where custom 3D graphics add value. Mobile and desktop apps combine Flutter, Dart, Swift, Kotlin, and Go. Upon completion, 100% of the source code and infrastructure access belongs to you.',
        ],
        [
          'Do you provide support and updates after launch?',
          'After deployment I verify indexing, Core Web Vitals performance, analytics, and form delivery across devices. I remain available for ongoing maintenance, refinements, and new features as your product grows.',
        ],
      ],
    },
    contact: {
      label: 'Contact',
      intro: 'Describe the challenge in a few sentences. I’ll review the context and get back to you on Telegram.',
      available: 'Available for new projects',
      submit: 'Copy brief and open Telegram',
      sent: 'Brief copied, paste it into the Telegram message.',
      required: 'Please add your name, contact, and project description.',
    },
    footer: {
      status: 'Available for new work, same-day response',
      actionLines: ['LET’S DISCUSS', 'YOUR PROJECT'],
      lead: 'Message me directly on Telegram or fill out a short brief so we can review scope, architecture, and timeline.',
      telegramBtn: 'Message on Telegram',
      briefBtn: 'Fill out brief',
      copied: 'Number copied',
      tagline: 'Full-cycle websites and mobile products, from visual direction and design systems to clean production code.',
      navCol: 'Sitemap',
      workCol: 'Selected work',
      connectCol: 'Connect',
      webLink: 'Web projects',
      mobileLink: 'Mobile products',
      briefLink: 'Short project brief',
      backToTop: 'Back to top',
      rights: 'All rights reserved.',
      copyright: 'Design & development: Andrew Romanov',
    },
    common: { menu: 'Menu', close: 'Close', back: 'Back', language: 'Language', next: 'Next', published: 'Published', notFound: 'Page not found', home: 'Go home' },
  },
  de: dictionaryDe,
  zh: dictionaryZh,
} as const

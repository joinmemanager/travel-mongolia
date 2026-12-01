// Сайтын тогтмол UI бичвэрийн толь: цэс, footer, хэсгийн гарчиг, товч, chip, «Бүх бичлэг →», хуудасны загварын
// (template) товч/breadcrumb. Агуулга (Contentful/Payload) энд орохгүй. Цэс/footer-ийн хуудасны нэрс
// lib/navigation.ts-ийн mn/en талбараас; богино бичлэгийн UI lib/shortsI18n.ts-д (6 хэлээр гараар орчуулсан).
//
// Мөр бүр mn, en заавал; zh-CN/ru/ko/ja сонголттой (байхгүй бол en, en ч алга бол mn).
//
// Хоёр хэрэглээ:
//  1. Одоогийн сайт (Google Translate, googtrans cookie): components/i18n/Ui.tsx нь зөвхөн mn/en-ийг ашиглана —
//     MN → mn; EN → en translate="no"; zh-CN/ru/ko/ja → en lang="en" (Google англиас орчуулна).
//  2. Payload-ын app/(i18n)/[lang]/ route-ууд (feat/payload): `ui(locale)(key, vars)` — тухайн хэлний мөр байвал
//     түүнийг, үгүй бол английг. feat/payload-ийн өмнөх lib/i18n/ui.ts-ийн түлхүүрүүд (home … notFound) ба API
//     энд хэвээр тул 12/1-ний merge-д энэ файлыг бүтнээр нь авна (docs/plan/payload-report.md §16).
//
// React-гүй, цэвэр өгөгдөл (сервер, client хоёуланд). Шинэ англи бичвэр нэмбэл docs/plan/i18n-audit.md-ийн
// «Нэмсэн англи бичвэр» жагсаалтад оруулна (эзэмшигч шалгана).

export type UiRow = { mn: string; en: string } & Partial<Record<'zh-CN' | 'ru' | 'ko' | 'ja', string>>;
export type UiLocalized = { mn: string; en: string };

const STRINGS = {
  // ---- Хуудасны загвар (feat/payload-ийн [lang] route-ууд; 6 хэлээр) ----
  home: { mn: 'Нүүр', en: 'Home', 'zh-CN': '首页', ru: 'Главная', ko: '홈', ja: 'ホーム' },
  provinces: { mn: 'Аймгууд', en: 'Provinces', 'zh-CN': '省份', ru: 'Аймаки', ko: '아이막', ja: 'アイマグ' },
  overview: { mn: 'Танилцуулга', en: 'Overview', 'zh-CN': '概况', ru: 'Обзор', ko: '개요', ja: '概要' },
  destinations: { mn: 'Зорих газрууд', en: 'Destinations', 'zh-CN': '目的地', ru: 'Направления', ko: '여행지', ja: '目的地' },
  soumCenter: { mn: 'Сумын төв', en: 'Soum center', 'zh-CN': '苏木中心', ru: 'Центр сомона', ko: '솜 중심지', ja: 'ソム中心地' },
  population: { mn: 'Хүн ам', en: 'Population', 'zh-CN': '人口', ru: 'Население', ko: '인구', ja: '人口' },
  area: { mn: 'Газар нутаг', en: 'Area', 'zh-CN': '面积', ru: 'Площадь', ko: '면적', ja: '面積' },
  backTo: { mn: '{x} руу буцах', en: 'Back to {x}', 'zh-CN': '返回{x}', ru: 'Назад: {x}', ko: '{x}(으)로 돌아가기', ja: '{x}に戻る' },
  emblemOf: { mn: '{x}ын сүлд', en: 'Emblem of {x}', 'zh-CN': '{x}徽章', ru: 'Герб: {x}', ko: '{x} 문장', ja: '{x}の紋章' },
  notFound: { mn: 'Мэдээлэл олдсонгүй', en: 'Page not found', 'zh-CN': '未找到页面', ru: 'Страница не найдена', ko: '페이지를 찾을 수 없음', ja: 'ページが見つかりません' },

  // ---- Navbar (хуучин lib/navStrings.ts) ----
  'nav.mainNav': { mn: 'Үндсэн цэс', en: 'Main menu' },
  'nav.viewAll': { mn: 'Бүгдийг үзэх', en: 'View all' },
  'nav.closePanel': { mn: 'Цэс хаах', en: 'Close menu' },
  'nav.openMenu': { mn: 'Цэс нээх', en: 'Open menu' },
  'nav.closeMenu': { mn: 'Цэс хаах', en: 'Close menu' },
  'nav.search': { mn: 'Хайх', en: 'Search' },
  'nav.map': { mn: 'Газрын зураг', en: 'Map' },
  'nav.book': { mn: 'Захиалах', en: 'Book now' },
  'nav.language': { mn: 'Хэл сонгох', en: 'Choose language' },

  // ---- Хайлтын цонх (Navbar) ----
  'search.title': { mn: 'Сайт дотроос хайх', en: 'Search the site' },
  'search.placeholder': {
    mn: 'Юу хайж байна? (Жишээ: Хөвсгөл, Виз, Төлөвлөгч, Бааз, Машин...)',
    en: 'What are you looking for? (e.g. Khuvsgul, visa, planner, camps, car...)',
  },
  'search.clear': { mn: 'Цэвэрлэх', en: 'Clear' },
  'search.close': { mn: 'Хаах', en: 'Close' },
  'search.popular': { mn: 'Түгээмэл хайлтууд:', en: 'Popular searches:' },
  'search.noResults': {
    mn: '«{q}» гэсэн түлхүүр үгээр илэрц олдсонгүй. Өөр үгээр хайж үзнэ үү.',
    en: 'No results for “{q}”. Try another word.',
  },
  'search.hintType': { mn: 'Хайх үгээ бичихэд шууд шүүгдэнэ', en: 'Results filter as you type' },
  'search.hintClick': { mn: 'Дарж хуудас руу үсрэнэ', en: 'Click to open the page' },
  // Түгээмэл хайлтын chip: mn нь хайлтын түлхүүр (индекс монгол), en нь зөвхөн шошго
  'search.q.khuvsgul': { mn: 'Хөвсгөл', en: 'Khuvsgul' },
  'search.q.visa': { mn: 'Виз', en: 'Visa' },
  'search.q.gobi': { mn: 'Говь', en: 'Gobi' },
  'search.q.car': { mn: 'Машин түрээс', en: 'Car rental' },
  'search.q.planner': { mn: 'Төлөвлөгч', en: 'Trip planner' },
  'search.q.camps': { mn: 'Жуулчны бааз', en: 'Tourist camps' },
  'search.q.terelj': { mn: 'Тэрэлж', en: 'Terelj' },

  // ---- Цэсний тэмдэг (components/NavItemLink.tsx; preview-д л) ----
  'badge.planned': { mn: 'Тун удахгүй', en: 'Coming soon' },
  'badge.draft': { mn: 'Ноорог', en: 'Draft' },
  'badge.soft': { mn: 'Хэсэгчлэн', en: 'Partial' },

  // ---- Footer ----
  'footer.intro': {
    mn: 'Монгол орны онгон дагшин байгаль, нүүдэлчдийн олон зуун жилийн баялаг өв соёл, хязгааргүй уудам тал нутгийн аяллыг албан ёсны мэдээллээр хүргэж байна.',
    en: "Official information on Mongolia's pristine nature, the rich heritage of its centuries-old nomadic culture and travel across the boundless steppe.",
  },
  'footer.about': { mn: 'Бидний тухай', en: 'About us' },
  'footer.follow': { mn: 'Биднийг дагаарай', en: 'Follow us' },
  'footer.contact': { mn: 'Холбоо барих', en: 'Contact' },
  'footer.address': {
    mn: 'Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв',
    en: 'Chonon Bort Center, Sukhbaatar District, Ulaanbaatar',
  },
  'footer.rights': { mn: 'Бүх эрх хуулиар хамгаалагдсан.', en: 'All rights reserved.' },

  // ---- Footer-ийн дээрх статистик (components/SiteStats.tsx; түлхүүр = `stats.<StatItem.key>`) ----
  // «Сум»-ыг Google «arrow/стрелка/箭» гэж орчуулдаг тул бусад хэлэнд англи эх (soum, docs glossary)
  'stats.aria': { mn: 'Сайтын статистик', en: 'Site statistics', 'zh-CN': '网站统计', ru: 'Статистика сайта', ko: '사이트 통계', ja: 'サイト統計' },
  'stats.provinces': { mn: 'Аймаг', en: 'Provinces', 'zh-CN': '省份', ru: 'Аймаки', ko: '아이막', ja: 'アイマグ' },
  'stats.soums': { mn: 'Сум', en: 'Soums', 'zh-CN': '苏木', ru: 'Сомоны', ko: '솜', ja: 'ソム' },
  'stats.pages': { mn: 'Хуудас', en: 'Pages', 'zh-CN': '页面', ru: 'Страницы', ko: '페이지', ja: 'ページ' },
  'stats.images': { mn: 'Зураг', en: 'Photos', 'zh-CN': '图片', ru: 'Фото', ko: '사진', ja: '写真' },
  'stats.languages': { mn: 'Хэл', en: 'Languages', 'zh-CN': '语言', ru: 'Языки', ko: '언어', ja: '言語' },
  'stats.total': { mn: 'Нийт зочин', en: 'Total visitors', 'zh-CN': '访客总数', ru: 'Всего посетителей', ko: '총 방문자', ja: '総訪問者数' },
  'stats.yesterday': { mn: 'Өчигдөр', en: 'Yesterday', 'zh-CN': '昨天', ru: 'Вчера', ko: '어제', ja: '昨日' },
  'stats.week': { mn: 'Өнгөрсөн 7 хоногт', en: 'Past 7 days', 'zh-CN': '过去7天', ru: 'За 7 дней', ko: '최근 7일', ja: '過去7日間' },
  'stats.month': { mn: 'Өнгөрсөн сард', en: 'Past month', 'zh-CN': '过去一个月', ru: 'За месяц', ko: '지난달', ja: '過去1か月' },

  // ---- Сум (аймгийн хуудас, газар/үйлчилгээний карт). Google «сум»-ыг «arrow» гэж орчуулдаг ----
  'soum.unit': { mn: 'сум', en: 'soum', 'zh-CN': '苏木', ru: 'сомон', ko: '솜', ja: 'ソム' },
  'soum.plural': { mn: 'сумд', en: 'soums', 'zh-CN': '苏木', ru: 'сомоны', ko: '솜', ja: 'ソム' },
  'soum.count': { mn: 'Сумын тоо', en: 'Soums', 'zh-CN': '苏木数', ru: 'Сомонов', ko: '솜 수', ja: 'ソム数' },
  // /about-us hero-гийн tooltip: «330 сумын баталгаатай мэдээлэл» (тоо нь тусдаа, notranslate)
  'about.soumsVerified': { mn: 'сумын баталгаатай мэдээлэл', en: 'soums with verified information' },
  'about.soumsVerifiedAll': { mn: 'Сумдын баталгаатай мэдээлэл', en: 'Verified information on soums' },
  'soum.orDistrict': { mn: 'Сум, дүүрэг', en: 'Soum / district', 'zh-CN': '苏木/区', ru: 'Сомон / район', ko: '솜 / 구', ja: 'ソム／区' },

  // ---- Хэсгийн layout (components/section/*) ----
  'section.topics': { mn: 'Сэдвийн жагсаалт', en: 'Topics' },
  'section.all': { mn: 'Бүгд', en: 'All' },
  'section.categories': { mn: 'Ангилал', en: 'Categories' },

  // ---- Нүүр хуудас ----
  'home.shorts': { mn: 'Монголыг богино бичлэгээр', en: 'Mongolia in Short Videos' },
  'home.shortsAll': { mn: 'Бүх бичлэг', en: 'All videos' },

  // ---- Хэвтээ бичлэг (lib/videos.ts-ийн VIDEOS_TITLE, components/videos/) ----
  'videos.title': { mn: 'Монголын үзэсгэлэн', en: 'The Beauty of Mongolia' },
  'videos.viewAll': { mn: 'Бүх бичлэгийг үзэх', en: 'Watch all videos' },
  'videos.play': { mn: 'Тоглуулах', en: 'Play' },
} as const satisfies Record<string, UiRow>;

export type UiKey = keyof typeof STRINGS;
export const UI: Record<UiKey, UiRow> = STRINGS;

// Payload-ын API (feat/payload): ui('ru')('home') → 'Главная'; ui('en')('backTo', { x: 'Arkhangai' })
export function ui(locale: string) {
  return (key: UiKey, vars: Record<string, string> = {}) => {
    const row = STRINGS[key] as Record<string, string>;
    const s = row[locale] ?? row.en ?? row.mn;
    return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  };
}

// Google Translate горимд толины хэл: монголоос бусад бүх хэлэнд англи эх (Google англиас орчуулна)
export const uiLangOf = (siteLang: string): 'mn' | 'en' => (siteLang === 'mn' ? 'mn' : 'en');

export const pickLocalized = (v: UiLocalized, siteLang: string): string => v[uiLangOf(siteLang)];

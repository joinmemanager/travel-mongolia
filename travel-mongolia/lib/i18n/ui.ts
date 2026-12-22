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

  // ---- Музейн богино бичлэг (lib/shorts.ts `museums`, 2026-12-08) ----
  // Сэдвийн нэр [таб, бүтэн]: lib/shortsI18n.ts NAMES.museums эндээс уншина
  'shorts.museums': { mn: 'Музей', en: 'Museums', 'zh-CN': '博物馆', ru: 'Музеи', ko: '박물관', ja: '博物館' },
  'shorts.museums.title': {
    mn: 'Монголын музейнүүд', en: 'Museums of Mongolia', 'zh-CN': '蒙古博物馆', ru: 'Музеи Монголии', ko: '몽골의 박물관', ja: 'モンゴルの博物館',
  },
  // /things-to-do/museums-ийн бичлэгийн мөр, музейн хуудасны тааруулсан бичлэг
  'museum.videos': { mn: 'Музейн бичлэгүүд', en: 'Museum videos', 'zh-CN': '博物馆视频', ru: 'Видео о музеях', ko: '박물관 영상', ja: '博物館の動画' },
  'museum.thisVideos': { mn: 'Энэ музейн бичлэг', en: 'Videos of this museum', 'zh-CN': '本馆视频', ru: 'Видео об этом музее', ko: '이 박물관 영상', ja: 'この博物館の動画' },

  // ---- Хэвтээ бичлэг (lib/videos.ts-ийн VIDEOS_TITLE, components/videos/) ----
  'videos.title': { mn: 'Монголын үзэсгэлэн', en: 'The Beauty of Mongolia' },
  'videos.viewAll': { mn: 'Бүх бичлэгийг үзэх', en: 'Watch all videos' },
  'videos.play': { mn: 'Тоглуулах', en: 'Play' },

  // ---- Газрын хуудас: дурсгалт газар, байгалийн/тусгай хамгаалалттай газар, музей, рашаан, destination ----
  // (2026-12-01, /en/ хуудсууд). mn нь өмнөх хатуу бичигдсэн бичвэртэй үг үсгээрээ ижил — mn хуудас өөрчлөгдөхгүй.
  'place.relatedPages': { mn: 'Холбогдох хуудсууд', en: 'Related pages' },
  'place.facts': { mn: 'Товч мэдээлэл', en: 'Key facts' },
  'place.category': { mn: 'Ангилал', en: 'Category' },
  'place.province': { mn: 'Харьяалах аймаг', en: 'Province' },
  'place.heritageSite': { mn: 'Түүх, соёлын дурсгалт газар', en: 'Historic and cultural site' },
  'place.location': { mn: 'Байршил', en: 'Location' },
  'place.weather': { mn: 'Цаг агаар', en: 'Weather' },
  'place.nearby': { mn: 'Ойролцоох газрууд', en: 'Nearby places' },
  'place.others': { mn: 'Бусад газрууд', en: 'Other places' },
  'place.othersOf': { mn: 'Бусад {x}', en: 'Other {x}' },
  'place.otherPlacesAria': { mn: 'Бусад газар', en: 'Other places' },
  'place.otherProtectedIn': { mn: '{x} дахь бусад тусгай хамгаалалттай газар', en: 'Other protected areas in {x}' },
  'place.otherNatureIn': { mn: '{x} дахь бусад байгалийн газар', en: 'Other natural sites in {x}' },
  'place.descSoon': { mn: 'Энэ газрын дэлгэрэнгүй тайлбар удахгүй нэмэгдэнэ.', en: 'A detailed description of this place is coming soon.' },
  'place.moreSoon': { mn: 'Тун удахгүй дэлгэрэнгүй мэдээлэл нэмэгдэнэ...', en: 'More details are coming soon...' },
  'place.backHome': { mn: 'Нүүр хуудас руу буцах', en: 'Back to the home page' },
  'place.allHeritage': { mn: 'Бүх түүхэн өв', en: 'All heritage sites' },
  'place.heritageList': { mn: 'Түүхэн өв, дурсгалт газрууд', en: 'Heritage and historic sites' },
  'place.protectedList': { mn: 'Тусгай хамгаалалттай газрууд', en: 'Protected areas' },
  'place.landscapes': { mn: 'Байгалийн тогтоц, ландшафт', en: 'Landscapes and landforms' },
  'place.museumsList': { mn: 'Музей, театр', en: 'Museums and theatres' },
  'place.wellnessList': { mn: 'Амралт, рашаан сувилал', en: 'Wellness and sanatoriums' },
  'place.heritageDescFallback': {
    mn: '{x}: Монголын түүх, соёлын дурсгалт газар. Байршил, цаг агаар, аялах мэдээлэл.',
    en: '{x}: a historic and cultural site in Mongolia. Location, weather and travel information.',
  },
  'place.destinationDescFallback': {
    mn: '{x}: Монголд аялах онцлох газар, үзэх зүйлс, аяллын мэдээлэл.',
    en: '{x}: a highlight of travel in Mongolia — what to see and travel information.',
  },
  'weather.failed': { mn: 'Цаг агаарын мэдээлэл татагдсангүй', en: 'Weather data could not be loaded' },
  'weather.loading': { mn: 'Цаг агаар ачааллаж байна...', en: 'Loading weather...' },
  'weather.source': { mn: 'Эх сурвалж:', en: 'Source:' },
  // Газрын ангилал (lib/tourismPlaces.ts CATEGORY_INFO-ийн en)
  'cat.strictly-protected': { mn: 'Дархан цаазат газар', en: 'Strictly protected area' },
  'cat.strictly-protected.pl': { mn: 'Дархан цаазат газрууд', en: 'Strictly protected areas' },
  'cat.national-park': { mn: 'Байгалийн цогцолборт газар', en: 'National park' },
  'cat.national-park.pl': { mn: 'Байгалийн цогцолборт газрууд', en: 'National parks' },
  'cat.nature-reserve': { mn: 'Байгалийн нөөц газар', en: 'Nature reserve' },
  'cat.nature-reserve.pl': { mn: 'Байгалийн нөөц газрууд', en: 'Nature reserves' },
  'cat.natural-monument': { mn: 'Байгалийн дурсгалт газар', en: 'Natural monument' },
  'cat.natural-monument.pl': { mn: 'Байгалийн дурсгалт газрууд', en: 'Natural monuments' },
  'cat.museum': { mn: 'Музей', en: 'Museum' },
  'cat.museum.pl': { mn: 'Музейнүүд', en: 'Museums' },
  'cat.theatre': { mn: 'Театр, урлагийн чуулга', en: 'Theatre and performing arts' },
  'cat.theatre.pl': { mn: 'Театр, урлагийн чуулгууд', en: 'Theatres and performing arts groups' },
  'cat.culture-center': { mn: 'Соёлын төв, номын сан', en: 'Cultural center and library' },
  'cat.culture-center.pl': { mn: 'Соёлын төв, номын сангууд', en: 'Cultural centers and libraries' },
  'cat.sanatorium': { mn: 'Рашаан сувилал', en: 'Sanatorium' },
  'cat.sanatorium.pl': { mn: 'Рашаан сувиллууд', en: 'Sanatoriums' },
  'cat.landscape': { mn: 'Байгалийн үзэсгэлэнт газар', en: 'Natural landmark' },
  'cat.landscape.pl': { mn: 'Байгалийн үзэсгэлэнт газрууд', en: 'Natural landmarks' },
  // Хэсгийн hero (lib/sections.ts) — [lang] хуудсанд
  'section.things.title': { mn: 'Үзэх, хийх зүйлс', en: 'Things to Do' },
  'section.things.kicker': { mn: 'Монгол орноор', en: 'Across Mongolia' },
  'section.things.intro': {
    mn: 'Байгаль, адал явдал, соёл, хоол, нүүдэлчин ахуй: Монголд үзэж, хийж болох бүхэн.',
    en: 'Nature, adventure, culture, food and nomadic life: everything to see and do in Mongolia.',
  },
  // ---- «Унших / Сонсох / Үзэх» горим (components/rlw/, lib/readListenWatch.ts) ----
  'rlw.modes': { mn: 'Хуудсыг унших, сонсох, үзэх', en: 'Read, listen or watch', 'zh-CN': '阅读、收听或观看', ru: 'Читать, слушать или смотреть', ko: '읽기, 듣기, 보기', ja: '読む・聴く・観る' },
  'rlw.read': { mn: 'Унших', en: 'Read', 'zh-CN': '阅读', ru: 'Читать', ko: '읽기', ja: '読む' },
  'rlw.listen': { mn: 'Сонсох', en: 'Listen', 'zh-CN': '收听', ru: 'Слушать', ko: '듣기', ja: '聴く' },
  'rlw.watch': { mn: 'Үзэх', en: 'Watch', 'zh-CN': '观看', ru: 'Смотреть', ko: '보기', ja: '観る' },
  'rlw.min': { mn: '{n} мин', en: '{n} min', 'zh-CN': '{n} 分钟', ru: '{n} мин', ko: '{n}분', ja: '{n}分' },
  'rlw.readText': { mn: 'Бичвэрийг унших', en: 'Read the text', 'zh-CN': '阅读文字', ru: 'Читать текст', ko: '본문 읽기', ja: '本文を読む' },
  'rlw.playVideo': { mn: 'Бичлэгийг тоглуулах', en: 'Play video', 'zh-CN': '播放视频', ru: 'Воспроизвести видео', ko: '동영상 재생', ja: '動画を再生' },
  'rlw.videoTitle': { mn: '{x} — бичлэг', en: '{x} — video', 'zh-CN': '{x} — 视频', ru: '{x} — видео', ko: '{x} — 동영상', ja: '{x} — 動画' },
  'rlw.player': { mn: 'Аудио тоглуулагч', en: 'Audio player', 'zh-CN': '音频播放器', ru: 'Аудиоплеер', ko: '오디오 플레이어', ja: 'オーディオプレーヤー' },
  'rlw.play': { mn: 'Тоглуулах', en: 'Play', 'zh-CN': '播放', ru: 'Играть', ko: '재생', ja: '再生' },
  'rlw.pause': { mn: 'Түр зогсоох', en: 'Pause', 'zh-CN': '暂停', ru: 'Пауза', ko: '일시정지', ja: '一時停止' },
  'rlw.back15': { mn: '15 секунд ухраах', en: 'Back 15 seconds', 'zh-CN': '后退15秒', ru: 'Назад на 15 секунд', ko: '15초 뒤로', ja: '15秒戻る' },
  'rlw.fwd15': { mn: '15 секунд урагшлуулах', en: 'Forward 15 seconds', 'zh-CN': '前进15秒', ru: 'Вперёд на 15 секунд', ko: '15초 앞으로', ja: '15秒進む' },
  'rlw.seek': { mn: 'Тоглуулах байрлал', en: 'Playback position', 'zh-CN': '播放进度', ru: 'Позиция воспроизведения', ko: '재생 위치', ja: '再生位置' },
  'rlw.speed': { mn: 'Хурд', en: 'Speed', 'zh-CN': '速度', ru: 'Скорость', ko: '속도', ja: '速度' },
  'rlw.contents': { mn: 'Агуулга', en: 'Contents', 'zh-CN': '目录', ru: 'Содержание', ko: '목차', ja: '目次' },
  'rlw.chapter': { mn: '{n}-р хэсэг', en: 'Part {n}', 'zh-CN': '第{n}部分', ru: 'Часть {n}', ko: '{n}부', ja: 'パート{n}' },
  'rlw.close': { mn: 'Тоглуулагчийг хаах', en: 'Close player', 'zh-CN': '关闭播放器', ru: 'Закрыть плеер', ko: '플레이어 닫기', ja: 'プレーヤーを閉じる' },
  // Сурталчилгааны баннерын дээрх шошго (components/ads/AdSlot.tsx)
  'ad.label': { mn: 'Сурталчилгаа', en: 'Advertisement', 'zh-CN': '广告', ru: 'Реклама', ko: '광고', ja: '広告' },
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

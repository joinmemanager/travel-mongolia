/* eslint-disable no-console */
// Google Translate-ийн орчуулгын аудит (docs/plan/i18n-audit.md).
//
// Headless Edge-ээр бодит Google Translate ачаалж (googtrans cookie), хуудас бүрт үндсэн цэс, дэд цэс бүр,
// хайлтын цонх, богино бичлэгийн бүх chip-ийг нээж, хуудсыг дуустал гүйлгэнэ. Дараа нь харагдаж буй DOM-оос
// орчуулагдаагүй үлдсэн кирилл текстийг цуглуулна:
//   - translate="no" / .notranslate доторх текстийг тооцохгүй (санаатай)
//   - Google орчуулсан текстээ <font>-оор ороодог. RU-д кирилл нь хэвийн тул зөвхөн <font>-гүй кирилл текстийг,
//     бусад хэлэнд аливаа кирилл текстийг «орчуулагдаагүй» гэж тооцно.
//
// Ажиллуулах (travel-mongolia/-аас; `next start` ажиллаж байх ёстой):
//   node scripts/i18n-audit.js --base http://localhost:3123 --out audit.json
//     [--langs en,zh-CN,ru,ko,ja] [--widths 1440,375] [--pages /,/about-us] [--edge <msedge.exe>]
//     [--banned 'arrow|стрелк|箭']  — орчуулсан хуудасны харагдах текст (innerText) болон title/aria-label/alt-д
//       энэ regex (i) таарсан мөрүүд үр дүнгийн `banned`-д орно, stderr-т хэвлэнэ (2026-12-01: «сум» → «arrow»)
//   node scripts/i18n-audit.js --report before.json after.json > ../docs/plan/i18n-audit.md
//
// Анхдагчаар хэлүүдийг ДАРААЛУУЛЖ шалгана (--concurrency 1): 5 хөтөч зэрэг ажиллахад Google Translate хүсэлтийг
// хязгаарлаж (net::ERR_FAILED, 429) бүтэн хуудас орчуулагдахгүй үлдэж, бодит байдлыг харуулахгүй (2026-11-27-нд
// шалгасан). Google-ийн орчуулгын хүсэлт алдаатай байсан хуудсыг нэг удаа дахин шалгана (retried: true).
// Нэг бүтэн ажиллагаа (5 хэл × 13 хуудас × 2 өргөн) ~1.5 цаг.
// Node 18+ (глобал fetch, WebSocket — Node 22+; Node 21-д --experimental-websocket).

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DEFAULT_PAGES = [
  '/',
  '/about-us',
  '/videos',
  '/stories',
  '/stories/photo-video',
  '/province/arkhangai',
  '/province/arkhangai/tsenkher',
  '/destination/heritage/place/amarbayasgalant-khiid',
  '/about/history',
  '/plan/accommodation',
  '/nature/unesco',
  '/impact',
  '/local',
];
const DEFAULT_LANGS = ['en', 'zh-CN', 'ru', 'ko', 'ja'];
const DEFAULT_EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Хөтөч доторх код ----------

// Орчуулагдаагүй кирилл текстийг цуглуулна. scope: CSS selector (зөвхөн тэр хэсэг) эсвэл null (бүх body).
const COLLECT = (lang, scope) => `(() => {
  const CYR = /[\\u0400-\\u04FF]/;
  const roots = ${scope ? `[...document.querySelectorAll(${JSON.stringify(scope)})]` : '[document.body]'};
  const out = [];
  const area = (el) => el.closest('dialog,[role=dialog]') ? 'dialog' : el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : 'main';
  const ctx = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 4; e = e.parentElement) {
      if (e.tagName === 'FONT') continue;
      let p = e.tagName.toLowerCase();
      if (e.id) p += '#' + e.id;
      else if (e.getAttribute('aria-labelledby')) p += '[' + e.getAttribute('aria-labelledby') + ']';
      parts.unshift(p);
      if (e.id) break;
    }
    return parts.join('>');
  };
  for (const root of roots) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      const t = (n.nodeValue || '').replace(/\\s+/g, ' ').trim();
      if (!t || !CYR.test(t)) continue;
      const el = n.parentElement;
      if (!el || el.closest('script,style,noscript,template,[translate=no],.notranslate,.skiptranslate,#goog-gt-tt')) continue;
      if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const inFont = !!el.closest('font');
      if (${JSON.stringify(lang)} === 'ru' && inFont) continue;
      out.push({ t: t.slice(0, 140), area: area(el), ctx: ctx(el), lang: el.closest('[lang]')?.getAttribute('lang') || '' });
    }
  }
  return out;
})()`;

// ---------- CDP ----------

async function openBrowser(edgePath, port) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-audit-'));
  const proc = spawn(edgePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--mute-audio',
    'about:blank',
  ]);
  let wsUrl;
  for (let i = 0; i < 60 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
    } catch {}
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) throw new Error('Edge CDP холбогдсонгүй');
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let id = 0;
  const pending = new Map();
  const errors = [];
  const handlers = [];
  const net = { reqs: new Map(), total: 0, failed: [] };
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
    // Google Translate-ийн орчуулгын хүсэлтүүд (translate-pa.googleapis.com г.м.): статус, алдаа
    if (m.method === 'Network.requestWillBeSent' && /translate/.test(m.params.request.url) && !/element\.js/.test(m.params.request.url))
      net.reqs.set(m.params.requestId, m.params.request.url);
    if (m.method === 'Network.responseReceived' && net.reqs.has(m.params.requestId)) {
      net.total++;
      if (m.params.response.status >= 400) net.failed.push(String(m.params.response.status));
    }
    if (m.method === 'Network.loadingFailed' && net.reqs.has(m.params.requestId)) net.failed.push(m.params.errorText);
    if (m.method === 'Runtime.exceptionThrown')
      errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      errors.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200));
    for (const h of handlers) h(m);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const evalJs = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  return {
    send,
    evalJs,
    errors,
    net,
    onEvent: (h) => handlers.push(h),
    close: () => {
      try {
        ws.close();
      } catch {}
      proc.kill();
    },
  };
}

// ---------- Нэг хуудас ----------

async function auditPage(b, base, lang, width, page, opts = {}) {
  const host = new URL(base).hostname;
  b.errors.length = 0;
  b.net.reqs.clear();
  b.net.total = 0;
  b.net.failed = [];
  await b.send('Network.clearBrowserCookies');
  await b.send('Network.setCookie', { name: 'googtrans', value: `/mn/${lang}`, domain: host, path: '/' });
  await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 800 });
  await b.send('Page.navigate', { url: base + page });
  // Google Translate ажиллаж эхлэх хүртэл (<html class="translated-ltr">), дээд тал нь 15 секунд
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    if (await b.evalJs(`document.readyState === 'complete' && document.documentElement.classList.contains('translated-ltr')`)) break;
  }
  await sleep(2500);

  // RU: Google-ийн орсоор орчуулсан текст заримдаа <font>-гүй үлддэг (кирилл тул ялгагдахгүй). Тиймээс зөвхөн
  // монгол үсэг (ө, ү) агуулсан эсвэл серверийн монгол HTML-д яг байгаа текстийг «орчуулагдаагүй» гэж тооцно.
  let mnText = '';
  if (lang === 'ru') {
    const html = await fetch(base + page).then((r) => r.text()).catch(() => '');
    mnText = html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ');
  }
  const untranslated = (t) => lang !== 'ru' || /[өүӨҮ]/.test(t) || mnText.includes(t);

  const found = new Map();
  const add = (items, step) => {
    for (const it of items || []) {
      if (!untranslated(it.t)) continue;
      const k = it.area + '|' + it.t;
      if (!found.has(k)) found.set(k, { ...it, step });
    }
  };
  const click = (sel, i = 0) => b.evalJs(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (!e) return false; e.scrollIntoView({ block: 'center' }); e.click(); return true; })()`);
  const count = (sel) => b.evalJs(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
  const esc = () => b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });

  // 1. Хуудсыг дуустал гүйлгэх (Google харагдах хэсгийг л орчуулдаг)
  await b.evalJs(`(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) {
      scrollTo(0, y); await new Promise((r) => setTimeout(r, 350));
    }
    scrollTo(0, document.documentElement.scrollHeight);
  })()`);
  await sleep(3000);
  add(await b.evalJs(COLLECT(lang, null)), 'scroll');
  await b.evalJs('scrollTo(0, 0)');
  await sleep(500);

  // 2. Цэс
  if (width >= 1280) {
    const n = await count('header nav button[aria-controls^="nav-panel-"]');
    for (let i = 0; i < n; i++) {
      await click('header nav button[aria-controls^="nav-panel-"]', i);
      await sleep(2500);
      add(await b.evalJs(COLLECT(lang, 'header')), `menu${i + 1}`);
      await click('header nav button[aria-controls^="nav-panel-"]', i);
      await sleep(300);
    }
  } else {
    if (await click('header button[aria-controls="nav-mobile"]')) {
      await sleep(2000);
      add(await b.evalJs(COLLECT(lang, 'header, #nav-mobile')), 'mobile-menu');
      const n = await count('button[aria-controls^="nav-m-"]');
      for (let i = 0; i < n; i++) {
        await click('button[aria-controls^="nav-m-"]', i);
        await sleep(1800);
        add(await b.evalJs(COLLECT(lang, 'header, #nav-mobile')), `mobile-menu${i + 1}`);
        await click('button[aria-controls^="nav-m-"]', i);
      }
      await click('header button[aria-controls="nav-mobile"]');
      await sleep(400);
    }
  }

  // 3. Хайлтын цонх: header-ийн эхний «хайх» товч (aria-haspopup эсвэл aria-label-аар)
  const opened = await b.evalJs(`(() => {
    const btn = [...document.querySelectorAll('header button')].find((x) => /хайх|search|поиск|搜索|검색|検索/i.test(x.getAttribute('aria-label') || ''));
    if (!btn) return false; btn.click(); return true; })()`);
  if (opened) {
    await sleep(2500);
    add(await b.evalJs(COLLECT(lang, null)), 'search');
    await esc();
    await sleep(400);
  }

  // 4. Богино бичлэгийн chip-ууд (role=tab) — бүгдийг дарна
  const tabs = await count('[role="tab"]');
  for (let i = 0; i < tabs; i++) {
    await click('[role="tab"]', i);
    await sleep(2000);
    add(await b.evalJs(COLLECT(lang, 'main')), `tab${i + 1}`);
  }
  // Бичлэгийн modal: эхний картыг нээж товчнуудыг шалгана
  if (await click('main button[aria-haspopup="dialog"][data-ga-event="shorts_play"]')) {
    await sleep(2500);
    add(await b.evalJs(COLLECT(lang, 'dialog[open], [role=dialog]')), 'shorts-modal');
    await esc();
    await sleep(400);
  }

  // 5. Хориотой үг (--banned): хуудсыг дахин дуустал гүйлгэж (Google харагдах хэсгийг л орчуулдаг) бүх текстээс
  let banned;
  if (opts.banned) {
    await b.evalJs(`(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) {
        scrollTo(0, y); await new Promise((r) => setTimeout(r, 300));
      }
    })()`);
    await sleep(2500);
    banned = await b.evalJs(`(() => {
      const re = new RegExp(${JSON.stringify(opts.banned)}, 'i');
      const out = new Set();
      for (const line of document.body.innerText.split(/\\n+/)) if (re.test(line)) out.add(line.trim().slice(0, 160));
      for (const el of document.querySelectorAll('[title],[aria-label],[alt]'))
        for (const a of ['title', 'aria-label', 'alt']) {
          const v = el.getAttribute(a);
          if (v && re.test(v)) out.add('@' + a + ': ' + v.slice(0, 160));
        }
      if (re.test(document.title)) out.add('<title>: ' + document.title);
      return [...out];
    })()`);
  }

  // translated: Google <html class="translated-ltr"> тавьсан эсэх; gt: орчуулгын хүсэлтийн тоо, алдаатай нь
  const translated = await b.evalJs(`document.documentElement.classList.contains("translated-ltr")`);
  return { items: [...found.values()], banned, errors: [...new Set(b.errors)].slice(0, 5), translated, gt: { total: b.net.total, failed: b.net.failed.slice(0, 10) } };
}

async function runLang(lang, opts, idx) {
  const b = await openBrowser(opts.edge, 9400 + idx);
  await b.send('Runtime.enable');
  await b.send('Network.enable');
  // GA-г хэмжилтэд оруулахгүй
  await b.send('Network.setBlockedURLs', { urls: ['*googletagmanager*', '*google-analytics*'] });
  // --shorts-from: /api/shorts/* хүсэлтийг өөр хостоос (жишээ нь production) авна. Локалд YouTube playlist байхгүй
  // үед англи fallback-ийг шалгахад хэрэгтэй.
  if (opts.shortsFrom) {
    await b.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/shorts/*', requestStage: 'Request' }] });
    b.onEvent((m) => {
      if (m.method !== 'Fetch.requestPaused') return;
      const u = new URL(m.params.request.url);
      fetch(opts.shortsFrom + u.pathname)
        .then((r) => r.text())
        .then((body) =>
          b.send('Fetch.fulfillRequest', {
            requestId: m.params.requestId,
            responseCode: 200,
            responseHeaders: [{ name: 'content-type', value: 'application/json' }],
            body: Buffer.from(body).toString('base64'),
          })
        )
        .catch(() => b.send('Fetch.continueRequest', { requestId: m.params.requestId }));
    });
  }
  const results = [];
  for (const width of opts.widths) {
    for (const page of opts.pages) {
      const t0 = Date.now();
      let r;
      try {
        r = await auditPage(b, opts.base, lang, width, page, opts);
        if (r.gt.failed.length || !r.translated) {
          const first = r;
          await sleep(5000);
          r = await auditPage(b, opts.base, lang, width, page, opts);
          r.retried = { items: first.items.length, gt: first.gt, translated: first.translated };
        }
      } catch (e) {
        r = { items: [], errors: ['AUDIT ' + e.message] };
      }
      results.push({ lang, width, page, ...r });
      console.error(`[${lang}] ${width}px ${page}: ${r.items.length} (${Math.round((Date.now() - t0) / 1000)}s)${r.banned ? ` banned=${r.banned.length}${r.banned.length ? ' ' + JSON.stringify(r.banned) : ''}` : ''}`);
    }
  }
  b.close();
  return results;
}

// ---------- Тайлан ----------

function report(beforeFile, afterFile) {
  const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const before = load(beforeFile);
  const after = afterFile ? load(afterFile) : null;
  const key = (r) => `${r.lang}|${r.page}`;
  // Google-ийн тал бүтэлгүйтсэн (хуудас огт орчуулагдаагүй, эсвэл орчуулгын хүсэлт алдаатай ба 10+ мөр) — кодын
  // асуудал биш тул хүснэгтэд † тэмдэгтэй, нийт дүнд оруулахгүй
  const gtFailed = (r) => !r.translated || (r.gt?.failed?.length > 0 && r.items.length >= 10);
  const failedKeys = (data) => new Set(data.results.filter(gtFailed).map(key));
  const sum = (data) => {
    const m = new Map();
    for (const r of data.results) {
      // Хоёр өргөнийг нэгтгэнэ: давхардсан текстийг нэг удаа тоолно
      const s = m.get(key(r)) || new Set();
      for (const it of r.items) s.add(it.area + '|' + it.t);
      m.set(key(r), s);
    }
    return m;
  };
  const sb = sum(before);
  const sa = after ? sum(after) : null;
  const fb = failedKeys(before);
  const fa = after ? failedKeys(after) : new Set();
  const langs = [...new Set(before.results.map((r) => r.lang))];
  const pages = [...new Set(before.results.map((r) => r.page))];
  const lines = [];
  lines.push('| Хуудас | ' + langs.map((l) => `${l} өмнө → дараа`).join(' | ') + ' |');
  lines.push('|---|' + langs.map(() => '---').join('|') + '|');
  let tb = 0;
  let ta = 0;
  for (const p of pages) {
    const cells = langs.map((l) => {
      const k = `${l}|${p}`;
      const b = sb.get(k)?.size ?? 0;
      const a = sa ? sa.get(k)?.size ?? 0 : null;
      if (!fb.has(k)) tb += b;
      if (!fa.has(k)) ta += a || 0;
      const bs = `${b}${fb.has(k) ? '†' : ''}`;
      return a === null ? bs : `${bs} → ${a}${fa.has(k) ? '†' : ''}`;
    });
    lines.push(`| \`${p}\` | ${cells.join(' | ')} |`);
  }
  lines.push(`| **Нийт** | ${sa ? `**${tb} → ${ta}**` : `**${tb}**`} (${langs.length} хэл × ${pages.length} хуудас, 1440px+375px; † нүдийг оруулаагүй) |`);
  lines.push('\n† — Google Translate тухайн ажиллагаанд хуудсыг орчуулаагүй эсвэл орчуулгын хүсэлт нь алдаатай байсан ' +
    '(хуудасны бараг бүх текст кирилл хэвээр). Кодын асуудал биш; давтан шалгахад ихэвчлэн 0 болдог.');
  const detail = (data, title, limit) => {
    const out = [`\n### ${title}\n`];
    for (const l of langs) {
      for (const p of pages) {
        const items = new Map();
        for (const r of data.results.filter((x) => x.lang === l && x.page === p)) {
          for (const it of r.items) {
            const k = it.area + '|' + it.t;
            const prev = items.get(k);
            items.set(k, { ...it, widths: [...(prev?.widths || []), r.width] });
          }
        }
        if (!items.size) continue;
        out.push(`\n**${l} \`${p}\`** (${items.size})\n`);
        const arr = [...items.values()];
        for (const it of arr.slice(0, limit))
          out.push(`- [${it.area}] ${it.t.replace(/\|/g, '\\|')} — \`${it.ctx}\`${it.lang ? ` lang=${it.lang}` : ''} (${it.widths.join('/')}px)`);
        if (arr.length > limit) out.push(`- … +${arr.length - limit}`);
      }
    }
    return out.join('\n');
  };
  // Google Translate-ийн хүсэлт алдаатай/орчуулга эхлээгүй хуудсууд (код биш, Google-ийн тал; дахин шалгасны дараа ч)
  const gtNote = (data, title) => {
    const bad = data.results.filter((r) => !r.translated || r.gt?.failed?.length);
    const retried = data.results.filter((r) => r.retried).length;
    lines.push(`\n${title}: дахин шалгасан ${retried}, дахин шалгасны дараа ч Google-ийн хүсэлт алдаатай ${bad.length}` +
      (bad.length ? ` — ${bad.map((r) => `${r.lang} ${r.page} ${r.width}px (${r.translated ? '' : 'орчуулга эхлээгүй; '}${(r.gt?.failed || []).join(', ')})`).join('; ')}` : ''));
  };
  if (before.results[0]?.gt) gtNote(before, 'Өмнө');
  if (after?.results[0]?.gt) gtNote(after, 'Дараа');
  console.log(lines.join('\n'));
  if (after) console.log(detail(after, 'Засварын дараа үлдсэн текст', 1000));
  console.log(detail(before, 'Засварын өмнө (хуудас бүрээс эхний 25)', 25));
}

async function main() {
  if (process.argv.includes('--report')) {
    const i = process.argv.indexOf('--report');
    report(process.argv[i + 1], process.argv[i + 2]);
    return;
  }
  const opts = {
    base: arg('base', 'http://localhost:3000'),
    edge: arg('edge', DEFAULT_EDGE),
    langs: arg('langs', DEFAULT_LANGS.join(',')).split(','),
    widths: arg('widths', '1440,375').split(',').map(Number),
    pages: arg('pages', DEFAULT_PAGES.join(',')).split(','),
    shortsFrom: arg('shorts-from', ''),
    banned: arg('banned', ''),
    concurrency: Number(arg('concurrency', '1')),
  };
  const out = arg('out', 'i18n-audit.json');
  const t0 = Date.now();
  // Хэлүүдийг concurrency-ийн тоогоор зэрэг (анхдагч 1 — дараалуулж)
  const queue = opts.langs.map((l, i) => [l, i]);
  const all = [];
  await Promise.all(
    Array.from({ length: Math.max(1, opts.concurrency) }, async () => {
      while (queue.length) {
        const [l, i] = queue.shift();
        all.push(await runLang(l, opts, i));
      }
    })
  );
  const results = all.flat();
  fs.writeFileSync(out, JSON.stringify({ date: new Date().toISOString(), opts, results }, null, 1));
  console.error(`Дууслаа: ${results.reduce((s, r) => s + r.items.length, 0)} мөр, ${Math.round((Date.now() - t0) / 60000)} мин → ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

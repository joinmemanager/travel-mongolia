// mn батч файлуудын «Эх сурвалж» холбоосын текстийг ҮСХ-ны хүснэгтийн албан нэрээр солино.
//   node scripts/content/source-titles.js docs/rewrite/mn/mn-003.md [...]
// [data.1212.mn](<…DT_NSO_0100_003V1.px/>) → [«ТОМООХОН ГОЛ, жилээр» хүснэгт, data.1212.mn](<…>)
// Хүснэгтийн кодыг холбоосын текстэд бичихгүй («_NSO_» налуу болж хувирдаг) — код URL-д үлдэнэ.
'use strict';
const fs = require('fs');

const TITLES = {
  DT_NSO_0100_001V1: 'МОНГОЛ УЛСЫН ЗАСАГ ЗАХИРГАА, НУТАГ ДЭВСГЭРИЙН НЭГЖ, бүс, аймаг, нийслэл, жилээр',
  DT_NSO_0100_002V1: 'ТОМООХОН УУЛС, жилээр',
  DT_NSO_0100_003V1: 'ТОМООХОН ГОЛ, жилээр',
  DT_NSO_0300_004V5: 'МОНГОЛ УЛСАД ОРШИН СУУГАА ХҮН АМЫН ТОО, байршил, баг, хороо, жилээр',
  DT_NSO_0300_006V5: 'ӨРХИЙН ТОО, байршил, баг, хороо, жилээр',
  DT_NSO_1001_021V1: 'МАЛЫН ТОО, малын төрөл, баг, хороо, жилээр',
};

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8');
  let n = 0;
  const out = src.replace(/\[data\.1212\.mn\]\(<([^>]*\/(DT_NSO_\d+_\d+V\d+)\.px\/)>\)/g, (m, url, code) => {
    if (!TITLES[code]) throw new Error(`${file}: хүснэгтийн нэр алга: ${code}`);
    n++;
    return `[«${TITLES[code]}» хүснэгт, data.1212.mn](<${url}>)`;
  });
  fs.writeFileSync(file, out);
  console.log(`${file}: ${n} холбоос`);
}

module.exports = { TITLES };

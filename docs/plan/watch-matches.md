# «Үзэх» товчны бичлэг — тааруулалтын САНАЛ

Үүсгэсэн: 2026-12-22, `scripts/rlw/suggest-watch-matches.ts`. **Neon-д ОРУУЛААГҮЙ** — эзэмшигч шалгаад «оруул» гэвэл
сонгосон мөрүүдийн `youtubeUrl` (боломжтой бол `youtubeDuration`)-ийг mn хэлэнд оруулна.

Эх сурвалж: production-ийн `/stories/photo-video/<сэдэв>` (8 Shorts playlist) болон `/videos` («Монголын үзэсгэлэн»)
хуудсанд 2026-12-22-нд харагдаж байсан 73 бичлэг (YouTube API-ийн түлхүүр локалд байхгүй тул). Хуудсууд: локал Postgres-ийн
нийтлэгдсэн 1328 хуудас (7 collection, mn). Neon-тай бага зэрэг зөрж болно.

Дүрэм: музейд сайтын «Энэ музейн бичлэг»-ийн дүрэм (`lib/museumVideos.ts`) яг хэвээр; бусад хуудсанд нэрийн ерөнхий бус
гол үгс бүгд бичлэгийн гарчигт таарах ёстой. **Өндөр** = ≥2 гол үг, гарчиг хоёр талаасаа таарсан (бичлэгийн гарчигт
илүү үг алга). **Дунд** = бичлэгийн гарчигт нэмэлт үг бий (өөр сэдэв байж болно), эсвэл нэг үгтэй нэр (ижил нэртэй өөр
газар байж болзошгүй) — заавал нүдээр шалгана.

Shorts нь босоо (9:16) бичлэг: `youtube.com/shorts/…` холбоосоор оруулбал «Үзэх» нь 9:16 тоглуулагчаар (голдоо, дэлгэцийн өндрийн ≤80%, хар зурвасгүй) гарна (`youtubeAspect` = Автомат). watch?v= хэлбэртэй босоо бичлэгт admin-д «9:16» сонгоно.

**Төлөв (2026-12-22):** эзэмшигчийн шийдвэрээр зөвхөн «өндөр» итгэлтэй мөрүүдийг (`scripts/rlw/apply-watch-matches.ts`) оруулна; «дунд» 7 болон эргэлзээтэй Эрдэнэ Зуу оруулахгүй, энэ жагсаалтад үлдэнэ.

## 1. Санал болгож буй тааруулалт (45 хуудас)

| # | Итгэл | Хуудас | Төрөл | Бичлэг (эхнийх нь youtubeUrl болно) | Эх сурвалж | Урт |
|---|---|---|---|---|---|---|
| 1 | өндөр | [Аварга Тосон нуур](https://www.travelhubmongolia.com/destination/landscapes/avarga-toson-nuur) | Газар/музей | [Аварга Тосон Нуур](https://www.youtube.com/shorts/75jd5Z7slEg) | Shorts: Байгалийн өв соёл | — |
| 2 | өндөр | [Амарбаясгалант хийд](https://www.travelhubmongolia.com/destination/heritage/place/amarbayasgalant-khiid) | Дурсгалт газар | [Амарбаясгалант хийд](https://www.youtube.com/shorts/IqanQl0WwfA) | Shorts: Сүм хийдүүд | — |
| 3 | өндөр | [Бурхадын утга бэлгэдэл](https://www.travelhubmongolia.com/about/culture/religion/burkhadyn-utga-belgedel) | Соёлын нийтлэл | [Бурхадын утга бэлгэдэл](https://www.youtube.com/shorts/Ks4uRPyMx5A) | Shorts: Бурхны шашин | — |
| 4 | өндөр | [Говийн Лха бурхан](https://www.travelhubmongolia.com/about/culture/religion/goviin-lkha-burkhan) | Соёлын нийтлэл | [Говийн Лха бурхан](https://www.youtube.com/shorts/DJWbDLJ1ogo) | Shorts: Бурхны шашин | — |
| 5 | өндөр | [Дархан Хулд уул](https://www.travelhubmongolia.com/destination/landscapes/darkhan-khuld-uul) | Газар/музей | [Дархан Хулд уул](https://www.youtube.com/shorts/cUtX2Bwq-Lo) | Shorts: Байгалийн өв соёл | — |
| 6 | өндөр | [Дилов хутагт Б.Жамсранжав](https://www.travelhubmongolia.com/about/history/people/dilov-khutagt-b-jamsranjav) | Соёлын нийтлэл | [Дилов Хутагт Жамсранжав](https://www.youtube.com/shorts/tmDIVLUs5Mk) | Shorts: Түүхэн эрхмүүд | — |
| 7 | өндөр | [Дэгэн Жигэний хавцал](https://www.travelhubmongolia.com/destination/landscapes/degen-jigenii-khavtsal) | Газар/музей | [Дэгэн Жигэний Хавцал](https://www.youtube.com/shorts/BL98kJ3EgQA) | Shorts: Байгалийн өв соёл | — |
| 8 | өндөр | [Дэлүүн болдог](https://www.travelhubmongolia.com/destination/landscapes/deluun-boldog) | Газар/музей | [Дэлүүн Болдог](https://www.youtube.com/shorts/VPlwspiF9Pk) | Shorts: Түүхийн өв соёл | — |
| 9 | өндөр | [Итгэлт хамба](https://www.travelhubmongolia.com/about/culture/religion/itgelt-khamba) | Соёлын нийтлэл | [Итгэлт Хамба](https://www.youtube.com/shorts/cZgApTEFEe4) | Shorts: Түүхэн эрхмүүд | — |
| 10 | өндөр | [Майдар бурхан](https://www.travelhubmongolia.com/about/culture/religion/maidar-burkhan) | Соёлын нийтлэл | [Майдар бурхан](https://www.youtube.com/shorts/IojZuuEYEnQ) | Shorts: Бурхны шашин | — |
| 11 | өндөр | [Манал бурхан](https://www.travelhubmongolia.com/about/culture/religion/manal-burkhan) | Соёлын нийтлэл | [Манал Бурхан](https://www.youtube.com/shorts/Z3bEzjErNtw) | Shorts: Бурхны шашин | — |
| 12 | өндөр | [Мандухай сэцэн хатан](https://www.travelhubmongolia.com/about/history/people/mandukhai-setsen-khatan) | Соёлын нийтлэл | [Мандухай сэцэн хатан](https://www.youtube.com/shorts/tZeVD3rgFgc) | Shorts: Түүхэн эрхмүүд | — |
| 13 | өндөр | [Манзуширын хийд](https://www.travelhubmongolia.com/destination/heritage/place/manzushiryn-khiid) | Дурсгалт газар | [Манзуширын Хийд](https://www.youtube.com/shorts/57mMjIFQY_4) | Shorts: Сүм хийдүүд | — |
| 14 | өндөр | [Онгийн хийд](https://www.travelhubmongolia.com/destination/heritage/place/ongiin-khiid) | Дурсгалт газар | [Онгийн Хийд](https://www.youtube.com/shorts/VBxVlTCJsPE) | Shorts: Сүм хийдүүд | — |
| 15 | өндөр | [Орхоны хүрхрээ](https://www.travelhubmongolia.com/destination/landscapes/orkhony-khurkhree) | Газар/музей | [Орхоны хүрхрээ](https://www.youtube.com/shorts/cmP7-GG-Q_g) | Shorts: Байгалийн өв соёл | — |
| 16 | өндөр | [Очирваань бурхан](https://www.travelhubmongolia.com/about/culture/religion/ochirvaani-burkhan) | Соёлын нийтлэл | [Очирваань бурхан](https://www.youtube.com/shorts/W3YfzFpPIGc) | Shorts: Бурхны шашин | — |
| 17 | өндөр | [Өгий нуур](https://www.travelhubmongolia.com/destination/landscapes/ugii-nuur) | Газар/музей | [Өгий нуур](https://www.youtube.com/shorts/0ggvLuv1kaQ) | Shorts: Байгалийн өв соёл | — |
| 18 | өндөр | [Өнгөний бэлгэдэл](https://www.travelhubmongolia.com/about/traditions/ungunii-belgedel) | Соёлын нийтлэл | [Өнгөний бэлгэдэл](https://www.youtube.com/shorts/OXyeT6CQMWo) | Shorts: Уламжлалт ёс заншил | — |
| 19 | өндөр | [Өндөр Гонгор](https://www.travelhubmongolia.com/about/history/people/undur-gongor) | Соёлын нийтлэл | [Өндөр Гонгор](https://www.youtube.com/shorts/KuwKmnoIYqM) | Shorts: Түүхэн эрхмүүд | — |
| 20 | өндөр | [Тайхар чулуу](https://www.travelhubmongolia.com/destination/landscapes/taikhar-chuluu) | Газар/музей | [Тайхар чулуу](https://www.youtube.com/shorts/PBwgh22AVH0) | Shorts: Байгалийн өв соёл | — |
| 21 | өндөр | [Тамчийн хавцал](https://www.travelhubmongolia.com/destination/landscapes/tamchiin-khavtsal) | Газар/музей | [Тамчийн хавцал](https://www.youtube.com/shorts/4GG-iRIGOsc) | Shorts: Байгалийн өв соёл | — |
| 22 | өндөр | [Төвхөн хийд](https://www.travelhubmongolia.com/destination/heritage/place/tuvkhun-khiid) | Дурсгалт газар | [Төвхөн хийд](https://www.youtube.com/shorts/gXvfj7DP9Jg) | Shorts: Сүм хийдүүд | — |
| 23 | өндөр | [Төрийн долоон эрдэнэ](https://www.travelhubmongolia.com/about/traditions/turiin-doloon-erdene) | Соёлын нийтлэл | [Төрийн долоон эрдэнэ](https://www.youtube.com/shorts/CiqwJ8yzj_c) | Shorts: Домог, аман түүх | — |
| 24 | өндөр | [Улсын их дэлгүүр](https://www.travelhubmongolia.com/destination/heritage/place/ulsyn-ikh-delguur) | Дурсгалт газар | [Улсын Их дэлгүүр](https://www.youtube.com/shorts/qztFKkD0Wlk) | Shorts: Түүхийн өв соёл | — |
| 25 | өндөр | [Үүртийн тохой](https://www.travelhubmongolia.com/destination/landscapes/uurtiin-tokhoi) | Газар/музей | [Үүртийн тохой](https://www.youtube.com/shorts/ZB0ndUhz6bQ) | Shorts: Байгалийн өв соёл | — |
| 26 | өндөр | [Хангарьд сахиус](https://www.travelhubmongolia.com/destination/heritage/place/khangarid-sakhius) | Дурсгалт газар | [Хангарьд сахиус](https://www.youtube.com/shorts/nsqpzsMUZs8) | Shorts: Домог, аман түүх | — |
| 27 | өндөр | [Хар Бухын балгас](https://www.travelhubmongolia.com/destination/protected/khar-bukhyn-balgas) | Газар/музей | [Хар бухын балгас](https://www.youtube.com/shorts/QdrB-GgTeyA) | Shorts: Домог, аман түүх, Shorts: Байгалийн өв соёл | — |
| 28 | өндөр | [Хатанбаатар Магсаржав](https://www.travelhubmongolia.com/about/history/people/khatanbaatar-magsarjav) | Соёлын нийтлэл | [Хатанбаатар Магсаржав](https://www.youtube.com/shorts/Xd-Gelhf9sk) | Shorts: Түүхэн эрхмүүд | — |
| 29 | өндөр | [Хойд цэнхэрийн агуй](https://www.travelhubmongolia.com/destination/landscapes/khoid-tsenkheriin-agui) | Газар/музей | [Хойд Цэнхэрийн агуй](https://www.youtube.com/shorts/F_Pff0CRyS0) | Shorts: Домог, аман түүх, Shorts: Байгалийн өв соёл | — |
| 30 | өндөр | [Хонгорын элс](https://www.travelhubmongolia.com/destination/landscapes/khongoryn-els) | Газар/музей | [Хонгорын элс](https://www.youtube.com/shorts/NwXMelyGuHI) | Shorts: Байгалийн өв соёл | — |
| 31 | өндөр | [Хорол тоглоом](https://www.travelhubmongolia.com/about/traditions/khorol-togloom) | Соёлын нийтлэл | [Хорол тоглоом](https://www.youtube.com/shorts/lLIeZCHcEB8) | Shorts: Уламжлалт ёс заншил | — |
| 32 | өндөр | [Цагаан суварга](https://www.travelhubmongolia.com/destination/heritage/place/tsagaan-suvarga) | Дурсгалт газар | [Цагаан суварга](https://www.youtube.com/shorts/457o2i7E79Y) | Shorts: Байгалийн өв соёл | — |
| 33 | өндөр | [Цонжинболдог - Чингис хааны морьт хөшөө](https://www.travelhubmongolia.com/destination/heritage/place/tsonjinboldog-chingis-khaany-morit-khushuu) | Дурсгалт газар | [Цонжинболдог- Чингис хааны морьт хөшөө](https://www.youtube.com/shorts/PWuh730EyfU) | Shorts: Түүхийн өв соёл | — |
| 34 | өндөр | [Цэнхэрийн халуун рашаан](https://www.travelhubmongolia.com/destination/landscapes/tsenkheriin-khaluun-rashaan) | Газар/музей | [Цэнхэрийн халуун рашаан](https://www.youtube.com/shorts/vPBWag5l7f8) | Shorts: Байгалийн өв соёл | — |
| 35 | өндөр | [Чойрын хийд](https://www.travelhubmongolia.com/destination/heritage/place/choiryn-khiid) | Дурсгалт газар | [Чойрын хийд](https://www.youtube.com/shorts/23tyl0Dlj1E) | Shorts: Сүм хийдүүд | — |
| 36 | өндөр | [Шар нохойн там](https://www.travelhubmongolia.com/destination/landscapes/shar-nokhoin-tam) | Газар/музей | [Шар нохойн там](https://www.youtube.com/shorts/jjQDD2s4a88) | Shorts: Домог, аман түүх | — |
| 37 | өндөр | [Ээж хад](https://www.travelhubmongolia.com/destination/landscapes/eej-khad) | Газар/музей | [Ээж хад](https://www.youtube.com/shorts/6rkRaALoZso) | Shorts: Түүхийн өв соёл | — |
| 38 | өндөр | [Язгуурын таван бурхан](https://www.travelhubmongolia.com/about/culture/religion/yazguuryn-tavan-burkhan) | Соёлын нийтлэл | [Язгуурын Таван Бурхан](https://www.youtube.com/shorts/DK_KeIboHEc) | Shorts: Бурхны шашин | — |
| 39 | дунд | [Бага газрын чулуу](https://www.travelhubmongolia.com/destination/landscapes/baga-gazryn-chuluu) | Газар/музей | [Монголын тал дундах чулуун гайхамшиг- (Бага газрын чулуу)](https://www.youtube.com/shorts/cwmQz-OAPLw) | Shorts: Байгалийн өв соёл | — |
| 40 | дунд | [Баянзаг](https://www.travelhubmongolia.com/destination/landscapes/bayanzag) | Газар/музей | [Баянзаг](https://www.youtube.com/shorts/qAzSI2Sy85w) | Shorts: Байгалийн өв соёл | — |
| 41 | дунд | [Буган хөшөө](https://www.travelhubmongolia.com/destination/heritage/place/bugan-khushuu) | Дурсгалт газар | [Буган чулуун хөшөө](https://www.youtube.com/watch?v=7qFIpdrbtps) | «Монголын үзэсгэлэн» (хэвтээ) | 1801 сек |
| 42 | дунд | [Говийн Их дархан газар А, Б](https://www.travelhubmongolia.com/destination/protected/goviin-ikh-darkhan-gazar-a-b) | Газар/музей | [Их говийн хамгаалагч](https://www.youtube.com/watch?v=5De12SQTh2s) | «Монголын үзэсгэлэн» (хэвтээ) | 32 сек |
| 43 | дунд | [Очир](https://www.travelhubmongolia.com/about/culture/religion/ochir) | Соёлын нийтлэл | [Очир](https://www.youtube.com/shorts/u0wjAJ2j81w) | Shorts: Бурхны шашин | — |
| 44 | дунд | [Тооны бэлгэдэл](https://www.travelhubmongolia.com/about/traditions/toony-belgedel) | Соёлын нийтлэл | [Тооны их бэлгэдэл](https://www.youtube.com/shorts/jrksisRhSoQ) | Shorts: Уламжлалт ёс заншил | — |
| 45 | дунд | [Унага тамгалах](https://www.travelhubmongolia.com/about/traditions/unaga-tamgalakh) | Соёлын нийтлэл | [Унага тамгалах ёс](https://www.youtube.com/shorts/IKmcSkJMbT0) | Shorts: Уламжлалт ёс заншил | — |

## 2. Эргэлзээтэй (хэд хэдэн хуудсанд ижил оноотой таарсан, 1) — санал болгохгүй

- [Эрдэнэ Зуу хийд](https://www.youtube.com/watch?v=e_JCywssnRc) → Эрдэнэзуу хийд (Дурсгалт газар) / Эрдэнэ Зуу (Соёлын нийтлэл)

## 3. Таараагүй бичлэг (27)

Гарчигт нь хуудасны нэр орсонгүй (сэдэвчилсэн бичлэг: ёс заншил, домог г.м.). Гараар холбох бол энд сонгоно.

- [Нүүдэлчин наадам](https://www.youtube.com/watch?v=ooXtzO9BXck) — «Монголын үзэсгэлэн» (хэвтээ)
- [Нутгийн айл](https://www.youtube.com/watch?v=K17qAJfuwVQ) — «Монголын үзэсгэлэн» (хэвтээ)
- [Монгол бөх](https://www.youtube.com/watch?v=0wwoy846Gtw) — «Монголын үзэсгэлэн» (хэвтээ)
- [Тэрхийн Цагаан нуур](https://www.youtube.com/watch?v=TdkhkY9zn2U) — «Монголын үзэсгэлэн» (хэвтээ)
- [Хоргын тогоо](https://www.youtube.com/watch?v=wW4hUE3qKQg) — «Монголын үзэсгэлэн» (хэвтээ)
- [Хар нуур](https://www.youtube.com/watch?v=LszoLBCRltA) — «Монголын үзэсгэлэн» (хэвтээ)
- [Монголын намар](https://www.youtube.com/watch?v=fA374uGQ5Kg) — «Монголын үзэсгэлэн» (хэвтээ)
- [Талын түмэн адуу](https://www.youtube.com/watch?v=gxeZe2IUdyA) — «Монголын үзэсгэлэн» (хэвтээ)
- [Монголын үзэсгэлэн](https://www.youtube.com/watch?v=IMc52U28O14) — «Монголын үзэсгэлэн» (хэвтээ)
- [Монгол орон минь, чи юутай үзэсгэлэнтэй вэ!](https://www.youtube.com/watch?v=qcYccbGUiq0) — «Монголын үзэсгэлэн» (хэвтээ)
- [Ламын гэгээн Лувсанданзанжанцан](https://www.youtube.com/shorts/EDJOcRs9Dxw) — Shorts: Бурхны шашин
- [Бэгз бурхан](https://www.youtube.com/shorts/WEUhryLSU54) — Shorts: Бурхны шашин
- [Найман Тахил](https://www.youtube.com/shorts/El0nOLag2OU) — Shorts: Бурхны шашин
- [Балданлхам бурхан](https://www.youtube.com/shorts/QUUF9_lnRbw) — Shorts: Бурхны шашин
- [Чингисийн чулуу](https://www.youtube.com/shorts/uXCI24dwjMM) — Shorts: Түүхэн эрхмүүд, Shorts: Домог, аман түүх
- [Шадар Ван Чингүнжав](https://www.youtube.com/shorts/VeY1kC1wanc) — Shorts: Түүхэн эрхмүүд
- [Сорхугтани Бэхи](https://www.youtube.com/shorts/QlFyMro-tIA) — Shorts: Түүхэн эрхмүүд
- [Шанхын Хийд](https://www.youtube.com/shorts/2AksF_cJsDA) — Shorts: Сүм хийдүүд
- [Хамрын Хийд](https://www.youtube.com/shorts/h1dhzBGfFqU) — Shorts: Сүм хийдүүд
- [Монголчуудын ертөнц: Ил хаант улс ба Персийн урлаг #2](https://www.youtube.com/shorts/ulvouOmEygs) — Shorts: Музей
- [Ил хаант улс ба Персийн урлаг #1](https://www.youtube.com/shorts/-3e0v1SoazQ) — Shorts: Музей
- [Чойрын Богд](https://www.youtube.com/shorts/IMISy9dCKlY) — Shorts: Байгалийн өв соёл
- [Хяргас нуур](https://www.youtube.com/shorts/CKVSN_hxF0o) — Shorts: Байгалийн өв соёл
- [Өөлд түмэн](https://www.youtube.com/shorts/1SjImBlaEKY) — Shorts: Уламжлалт ёс заншил
- [Босгон дээрээ бүү гишгэ](https://www.youtube.com/shorts/sheOCaxB64Q) — Shorts: Уламжлалт ёс заншил
- [Долоон бурхан](https://www.youtube.com/shorts/LdVAPj-kmjk) — Shorts: Уламжлалт ёс заншил
- [Хүүхдэд нэр өгөх ёсон](https://www.youtube.com/shorts/oV5YadlXGtg) — Shorts: Уламжлалт ёс заншил

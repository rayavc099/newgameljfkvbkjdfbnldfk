# ۰۹ — معماری فنی، live-ops و analytics

> **وضعیت:** بخش «معماری فعلی» از repo بازبینی شده است؛ بقیه، پیشنهادهای آینده‌اند. هیچ backend، telemetry، Android build، SLO یا live-player cohort در مخزن وجود ندارد. اعداد قدیمی FCP/TTI/FPS، cadence، قیمت/درآمد، queue و roadmap اندازه‌گیری یا تأیید نشده‌اند و به‌عنوان هدف محصول پس گرفته می‌شوند؛ مقادیر تصمیم‌گیری `TBD` هستند.

---

## ۱. معماری واقعی prototype

- Three.js `0.187.0` + Vite `8.4.0` + JavaScript؛ `npm run build` خروجی را در `docs/` می‌سازد.
- فونت Vazirmatn Variable از `@fontsource-variable/vazirmatn@5.3.0` محلی bundle می‌شود؛ Google Fonts در runtime لازم نیست و مجوز SIL OFL در `public/fonts/LICENSE.txt` قرار دارد. Headless subpath smoke، computed family و بارگیری سه subset را تأیید کرد [M1]؛ یک visual spot-check نیز خوانایی متن فارسی/لاتین را دید، اما چند emoji/icon به صورت glyph ناموجود افتادند [M4]. علت fallback، ماتریس واقعی مرورگر/دستگاه و آزمون کامل روی device آفلاین `TBD` است.
- منطق بازی در `src/main.js`، منطق grid/line در `src/slot.js`، و assetها در `public/` هستند.
- بازی local-only است و bot محلی دارد؛ حساب، backend، PvP، Level matchmaking، server RNG، replay و analytics پیاده‌سازی نشده‌اند.
- حلقهٔ combat از `requestAnimationFrame` و `dt` استفاده می‌کند؛ simulation tick مستقل از render و replay determinism در این prototype اثبات نشده است.

---

## ۲. سنجش فنی — هدف‌ها `TBD`

| سنجه | وضعیت فعلی/قدم بعدی | target محصول |
|---|---|---|
| FCP، TTI و زمان load مدل‌ها | روی build و اتصال/دستگاه تعریف‌شده اندازه‌گیری نشده | `TBD` |
| حجم انتقال، parse، GPU memory و peak RAM | دارایی در repo هست؛ بودجهٔ download و مصرف runtime از device profile به دست نیامده | `TBD` |
| FPS، frame-time و کیفیت animation | Android/device matrix آزموده نشده | `TBD`؛ اول device class و مسیر تست مشخص شود |
| crash/error rate | telemetry و تعریف session/نبرد معتبر وجود ندارد | `TBD`؛ پیش از این عدد باید denominator و instrumentation تعریف شود |
| صحت combat با refresh rate متفاوت | smoke Home/WebGL/plan/یک spin و یک knockout طبیعی bot-versus-hero تا `phase=over` را در viewport کوچک پوشش داد [M3]؛ پایان از نابودی کریستال بود و timer کامل نشد. مسیر debug `resolve→result` هم جداگانه smoke شده؛ سه‌راند کامل، combat replay و refresh-rate test هنوز انجام نشده‌اند. | invariant و معیار پذیرش پس از جداسازی simulation `TBD` |

Lighthouse/DevTools و ابزارهای Android صرفاً گزینهٔ اندازه‌گیری‌اند؛ هیچ‌یک بدون build و device profile مبنای ادعای performance نیستند. یادداشت Slotbound دربارهٔ اثر FPS پایین بر attack speed و اصلاح trigger چندهدفه فقط نمونه‌ای از ریسک simulation است `[S207]`، نه benchmark عملکرد SlotBrawl.

---

## ۳. معماری online — طرح، نه انتخاب

| مسئله | جهت طراحی برای ارزیابی | وضعیت |
|---|---|---|
| مرجع نتیجه | محصول online باید state/action را server-side اعتبارسنجی کند؛ جزئیات authority و تفکیک presentation از simulation طراحی نشده | `TBD` |
| انتقال پیام | WebSocket، HTTP/SSE یا راه دیگر را بر اساس phase/action flow و deployment مقایسه کن | transport و payload `TBD`؛ نه الزاماً WebSocket/JSON |
| RNG و audit | server RNG، ruleset version و log/commitment گزینه‌های threat model هستند؛ commit-reveal به‌تنهایی جلوی تقلب/دست‌کاری را تضمین نمی‌کند | پروتکل، افشای seed و security review `TBD` |
| reconnect/disconnect | snapshot یا replay، action deadline، bot takeover و penalty باید همراه با UX/قواعد بازی طراحی شوند | policy، زمان و persistence `TBD` |
| زمان‌بندی | تصمیم‌گیری هم‌زمان/پنهان و resolve محصول باید با رفتار prototype و latency target تفکیک شود | عدد latency یا sync rate از brief/benchmark بازار نتیجه نمی‌شود؛ `TBD` |

هر انتخاب شبکه/میزبانی نیازمند نمونهٔ end-to-end، queue simulation، تهدیدسنجی، هزینهٔ اجرا و تست reconnect است. Colyseus، Nakama، Socket.IO، `ws` و سرویس‌های backend در `TOOLS.md` فقط گزینه‌اند، نه انتخاب محصول.

---

## ۴. Live-ops — cadence و featureها باز هستند

Daily missions، صندوق ورود، leaderboard، friend challenge، season, battle pass و انتشار unit ماهانه از brief یا دادهٔ این repo نتیجه نمی‌شوند. آن‌ها backlog hypothesis هستند؛ scope باید با تیم/هزینهٔ عملیات، کیفیت حلقهٔ پایه، privacy، moderation و آزمون کاربر تعیین شود.

| تصمیم/سنجه | وضعیت |
|---|---|
| daily/weekly/seasonal cadence | `TBD`؛ cadence ثابت بدون evidence انتخاب نشود |
| D1/D7/D30 و DAU | KPI محصول `TBD`؛ cohort، region، OS، attribution، sample size و زمان‌بندی باید تعریف شوند |
| ریتنشن یا session length به‌عنوان اثر یک feature | از همبستگی/benchmark به‌تنهایی نتیجه‌گیری علّی نمی‌شود؛ آزمایش کنترل‌شده یا طرح تحلیل لازم است |
| feature rollout و balance patch | ruleset/build version و changelog ثبت شود؛ cadence انتشار `TBD` |

---

## ۵. Monetization — بدون forecast یا سهم هدف

مدل کسب‌وکار، ads/IAP، قیمت، سهم درآمد و تبدیل کاربر هنوز انتخاب نشده‌اند. جدول درصدی و قیمت‌های draft قبلی مبنای داده ندارند و پس گرفته می‌شوند. هر گزینه باید با financial model، آزمون واقعی، policy پلتفرم و ranked fairness بررسی شود. اصل پیشنهادی عدالت: خرید نباید بر RNG یا Battle Power در ranked مزیت ایجاد کند؛ استثناها/نرمال‌سازی هنوز نیازمند design و test هستند.

---

## ۶. Analytics — event plan، telemetry هنوز ساخته نشده

نمونهٔ eventها برای طراحی instrumentation است، نه ادعای وجود telemetry:

| Event پیشنهادی | فیلدهای نمونه | پرسش تحلیلی |
|---|---|---|
| `battle_start` | `build`, `ruleset_version`, region bucket, mode | کدام build/mode شروع شد؟ |
| `spin_start` / `spin_result` | round, action id, grid, line results, outputs, ruleset version | outcome تکرارپذیر و قابل‌توضیح است؟ |
| `nudge_used` | column, manual selection, before/after, action id | Nudge کِی و با چه تغییری استفاده شد؟ |
| `risk_attempt` | win, probability version, reward types, bench/coin delta | ریسک واقعاً چه چیزی را تغییر می‌دهد؟ |
| `unit_place` / `unit_absorb` | source/target, cell, star before/after | چه انتخابی از خروجی ساخته شد؟ |
| `combat_event` | order, source, targets, damage, shield, trigger | نتیجه از log قابل‌بازتولید است؟ |
| `round_lock` / `battle_end` | phase time, unfinished actions, result, duration | timeout/خروج/نتیجه در کدام مرحله رخ داد؟ |
| `session_end` / `error` | session duration, error class, build | پایداری و خروج در کدام build/device دیده شد؟ |

Schema، consent/notice، data minimization، retention window، deletion، pseudonymous IDs و دسترسی به داده باید پیش از افزودن SDK مشخص شوند. seed خصوصی یا token محرمانه را در client telemetry ثبت نکن؛ شناسهٔ commitment و log امن سرور گزینه‌اند و threat model لازم دارند. D1/D7/D30 را با FTUE completion یا upgrade purchase به‌صورت علّی یکی نکن: این‌ها سنجه‌ها/تشخیص‌های متفاوت‌اند و برای علت‌یابی به design تحلیل نیاز است.

---

## ۷. مراحل پیشنهادی بدون زمان‌بندی مصوب

1. **قفل audit قواعد prototype:** spin/Nudge/RISK/spell action-state و upgrade reset را اصلاح/تصمیم‌گیری؛ هر رفتار قابل‌قبول را با regression test پوشش بده.
2. **ابزار math:** `duelsim` پس از تثبیت ruleset برای چند seed، seat mirror، self-play و confidence interval؛ معیار/حجم نمونه `TBD` بر اساس دقت موردنیاز.
3. **Usability و device:** مشاهدهٔ کنترل/خوانایی، profile روی دستگاه‌های منتخب؛ orientation، performance budget و resolve timing بر مبنای اندازه‌گیری `TBD`.
4. **Online slice:** فقط پس از آماده‌شدن pure resolver، threat model، data model و disconnect policy، یک match end-to-end بساز.
5. **Telemetry/private beta:** پس از privacy review و تعریف cohort/KPI؛ retention، درآمد یا queue target را پیش از دادهٔ معتبر اعلام نکن.

هیچ timeline روزانه/۹۰روزه یا عدد عبور در این بخش برآورد معتبر نیست؛ زمان و acceptance threshold بعد از scope و آزمایش تعیین شود.

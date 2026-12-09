# SOURCES — فهرست منابع شماره‌دار

> ادعاهای عددیِ بیرونی باید به شناسه‌های منبع ارجاع دهند؛ اندازه‌گیری‌های کد/محاسبات محلی باید روش و artifact خود را مشخص کنند (مانند `[M#]`).
> تاریخ ثبت بازبینی: ۲۰۲۶-۱۲-۰۱. هدف آرشیوی قدیمی: ۵۰۰ ردیف؛ این هدف معیار کیفیت/قبولی نیست. وضعیت فعلی: **۲۷۶ ردیف شماره‌دار** پس از افزودن S231–S293؛ این شمار نه تعداد URLهای یکتای deduplicate‌شده است و نه تعداد منابع مستقلِ واکشی/اعتبارسنجی‌شده. گروه H و بخش‌هایی از گروه I کاتالوگ هستند و تا بررسی کامل، شاهد سطح ۳ محسوب نمی‌شوند. در این نوبت S231–S248 (چهار patch رقبا، ده صفحهٔ WAI و چهار سند فنی multiplayer)، S249–S259 (یازده مقاله/صفحهٔ پژوهشی)، S260–S269 (ده راهنمای WAI)، S270–S281 (دوازده صفحهٔ پژوهشی تکمیل‌شده: ده انتشار اولیهٔ تجربی و دو مرور شواهد، یکی نظام‌مند/meta-analysis) و S282–S293 (دوازده راهنمای WAI تکمیل‌شده) با همهٔ chunkهای گزارش‌شدهٔ صفحات ثبت‌شده واکشی شدند. دفتر 17 اکنون ۱۰۲ URL کامل و یکتای صریحاً ثبت‌شده دارد؛ در شمار پژوهش، ۲۰ انتشار اولیهٔ تجربی/داده‌محور، دو مرور شواهد (یکی مرور نظام‌مند/meta-analysis) و یک پیش‌چاپ شبیه‌سازی/روش‌شناختی از هم جدا هستند؛ مطالعهٔ انسانی روی SlotBrawl همچنان انجام نشده است. S11/S12/S201/S202، S209–S212، S214–S220 و منابع فنی S32/S35/S65 نیز دوباره/برای نخستین‌بار با همهٔ chunkها خوانده شدند؛ S204–S208 در refetch فعلی فقط shell بودند و در شمارش hard نمی‌آیند. فهرست exact URLهای کامل و قواعد جداسازی تعداد URL از مطالعات مستقل در `research/17-competitive-source-audit.md` است. S227 فقط با جست‌وجوی تصویر دیده شد و واکشی پست Reddit با 403 رد شد. چند patch رسمی از یک توسعه‌دهنده، حتی اگر URLهایشان یکتا باشد، چند مطالعهٔ مستقل به‌حساب نمی‌آیند.

---

## شناسه‌های مشاهدهٔ تصویری (`C#`)

| شناسه | مشاهده | محل ثبت |
|---|---|---|
| C3 | تصاویر واقعی Slotbound از Steam/GameMeca؛ قاب دستگاه ۳×۳، میدان، HUD و نوارهای آیتم. فقط جایگاه را توصیف می‌کند و تعداد paylines را ثابت نمی‌کند. | صفحهٔ تصویری Steam و خبر GameMeca در S11–S12؛ تصویرهای مقاله: https://cdn.gamemeca.com/data_center/346/574/20261104154520.webp ، https://cdn.gamemeca.com/data_center/346/577/20261104154521.webp ، https://cdn.gamemeca.com/data_center/346/573/20261104154520.webp |
| C4 | مشاهدهٔ تصویریِ محدود برای roster: grid کارت‌های Brawl Stars از نتیجهٔ تصویری Reddit و صفحه‌ای که screenshot انتخاب قهرمان Marvel Rivals را فهرست می‌کند. فقط برای مقایسهٔ تمایز portrait و discoverability؛ تصویر بیرونی وارد محصول نشد. | `[S226][S227]`؛ جزئیات اعتبار/محدودیت در `13-hero-roster-evidence.md`. |
| C5 | مشاهدهٔ تصویریِ محدود برای میدان نبرد: Setr's Auto Battler با دو دکمهٔ سرعت، نام تیم، نوار/نشان‌های واحد و آرنای دو‌بعدی؛ Into the Breach با شبکهٔ ایزومتریک، پیش‌نمایش قرمز حمله، Attack Order و HUD اهداف/Power Grid. این‌ها شواهد دو زیرژانر متفاوت‌اند، نه دستور کپی؛ هیچ تصویر یا asset ثالثی در محصول استفاده نشد. | صفحهٔ Google Play در `[S228]` و راهنمای ثانویهٔ تصویری `[S229]`؛ تصاویر جست‌وجو در پوشهٔ محلیِ مستثنا از Git؛ تحلیل در `14-battlefield-evidence.md`. |

---

## اندازه‌گیری‌های محلی (`M#`)

| شناسه | روش و مشاهده | محدودیت |
|---|---|---|
| M1 | ۲۰۲۶-۱۲-۰۱: پس از `npm run build` با Vite `8.4.0`، `docs/` در یک Node static HTTP harness زیر `/newgameljfkvbkjdfbnldfk/` سرو شد. Headless Chromium `158.0.8127.0` (`@sparticuz/chromium@158.0.0`, Puppeteer Core `25.19.0`, SwiftShader, viewport `1280×720`) در Home/WebGL/plan یک spin را انجام داد. نمونهٔ «سلام SlotBrawl 123 Ā» برای Vazirmatn Variable، `document.fonts.check` و computed family را تأیید کرد؛ هر سه WOFF2، هر هفت UI PNG و `fonts/LICENSE.txt` status 200 داشتند. درخواست HTTP(S) به میزبان بیرونی، uncaught JavaScript pageerror، خطای HTTP یا شکست محلی ثبت نشد؛ canvas buffer/box برابر `1048×720` بود. | harness محلی، نه deploy واقعی GitHub Pages؛ smoke آزمون بصری فونت، compatibility/browser-device matrix یا benchmark نیست و اجرای روی دستگاه واقعی/قطع شبکه را اثبات نمی‌کند. جزئیات در `research/06-toolchain.md`. |
| M2 | ۲۰۲۶-۱۲-۰۱: نصب پاک با `npm ci` طبق lockfile؛ سپس `npm run build` شامل `tools/validate-build.js` و `node tools/slotsim.mjs`. npm گزارش کرد ۱۹ بسته اضافه/۲۰ بسته audit‌شده و ۰ vulnerability؛ build و guard موفق، خروجی simulator طبق `06-toolchain.md`. | وضعیت آسیب‌پذیری فقط خروجی npm audit در همان اجراست، نه تضمین امنیتی دائمی؛ `slotsim` هنوز شبیه‌ساز کامل duel/economy نیست. |
| M3 | ۲۰۲۶-۱۲-۰۱: تکرار اندازه‌گیری‌شده با headless Chromium `158.0.8127.0` / SwiftShader در static `docs/` subpath harness، viewport `640×360` و `deviceScaleFactor=0.5`. پس از ورود به plan، `ready` بلافاصله زده شد، بدون spin یا چیدن unit؛ stopwatch از Ready تا نتیجه `44.578s` را ثبت کرد. combat طبیعی به `phase=over` رسید چون HP کریستال بازیکن صفر شد؛ HP حریف ۱۳۰ ماند، `combatTime≈1.55` بود و Result UI دیده شد. خطای pageerror، HTTP یا درخواست محلی ناموفق دیده نشد. | این نمونه فقط یک knockout در viewport کوچک/رزولوشن پایین را پوشش می‌دهد؛ پایان timer، سه‌راند کامل، player unit placement، refresh-rate behavior یا performance واقعی دستگاه را نمی‌سنجد. جزئیات در `research/06-toolchain.md`. |
| M4 | ۲۰۲۶-۱۲-۰۱: دو screenshot موقت از Home و plan در همان static subpath harness/headless Chromium `158.0.8127.0`, SwiftShader, `1280×720`; `document.fonts.check` true و computed family Vazirmatn Variable. بازرسی دیداری نشان داد متن فارسی/لاتین در این capture خواناست؛ چند emoji/icon در Home به شکل مربعِ glyph ناموجود دیده شدند. فایل‌های موقت `shot-font-home.png` و `shot-font-plan.png` در نشست ساخته و دیده شدند، نه به‌عنوان asset محصول. | این فقط visual spot-check هدلس است؛ علت مربع‌های emoji/fallback، rendering در OS/browserهای واقعی، چیدمان روی موبایل یا accessibility بررسی نشده است. نبود emoji glyph را به Vazirmatn نسبت نده؛ پوشش فونت سیستم/emoji این محیط آزموده نشده. |
| M5 | ۲۰۲۶-۱۲-۰۱: هدلس Chromium `158.0.8127.0` / SwiftShader روی Vite dev server محلی (`5177`)، viewport `1440×900`. پس از ورود، shell برابر `1240×772` و هر سه کارت `220×279` بودند؛ سند overflow نداشت. تعامل‌ها: preview Volt، Defense→Bruno، search `volt`→Volt و confirm→ذخیرهٔ `heroId` در localStorage. نشست reload جداگانه تأیید کرد `body`، `hair` و `acc` سفارشیِ save قدیمی حفظ می‌شوند و در SVG بازتاب دارند. screenshot پیش/پس از تغییر در `research/screenshots/` نگه‌داری شد. | screenshotهای UI از dev server هستند، نه static `docs/`; build تولیدی و validator جداگانه موفق شدند. آزمون screen reader، playtest و device-test انجام نشده است. |
| M6 | ۲۰۲۶-۱۲-۰۱: همان صفحه در `390×844`. سند `390×844` و بدون overflow افقی؛ خود screen تا `159px` عمودی scroll می‌شد تا هر سه کارت `106px` عرض کامل دیده شوند. screenshot شبکه پس از scroll در `research/screenshots/hero-roster-mobile-grid.png` ثبت شد. | هدلس/SwiftShader است؛ اندازهٔ tap واقعی، رفتار موبایل فیزیکی و accessibility ارزیابی نشده‌اند. |
| M7 | ۲۰۲۶-۱۲-۰۱: viewport landscape `844×390`: shell `832×306` و سه کارت `149×120`; سند و viewport هم‌اندازه و بدون overflow ثبت شدند. | تنها یک viewport افقی و یک build؛ برای نمایشگرهای دیگر یا تغییر جهت در دستگاه واقعی تعمیم داده نمی‌شود. |
| M8 | ۲۰۲۶-۱۲-۰۱: مرور میدان در هدلس Chromium `158.0.8127.0` / SwiftShader روی Vite محلی (`5177`) با screenshotهای `research/screenshots/battlefield-*`; transition smoke فازها روی preview خروجی static (`4173`) نیز تکرار شد. پیش/پس در desktop `1280×720` و landscape `844×390` ثبت شد؛ در هر دو حالت چیدمان نشانگرهای ۱۹ خانهٔ خالی را برای نیروی منتخب می‌داد. در landscape، ناحیهٔ داخلی stage `560×372`، سند `844×390` و تایمر `82×29` بود؛ بعد از تغییر فاصلهٔ متن phase تا شمارشگر `۲px` اندازه‌گیری شد و overflow دیده نشد. مقادیر DOM/ARIA در transitionهای plan=`چیدمان`، resolve=`نبرد` و roundEnd=`ارتقا` تأیید شد؛ color و accessible name با فاز هم‌خوان بودند. console/pageerror در smokeهای موفق خالی بود. | headless و seed/حالت آزمایشی با debug hooks است؛ screenshot و attribute check معادل آزمون screen reader، گوشی واقعی، زمان‌بندی بازی کامل یا playtest نیست. جزئیات/مراجع در `14-battlefield-evidence.md`. |
| M9 | QA تعاملی با Puppeteer Core `24.43.1`، `@sparticuz/chromium` `158.0.0` (Headless Chromium `158.0.8127.0` / SwiftShader)، Vite `8.4.1` محلی (`5183`) و viewport `1280×720`. پس از Play و انتخاب bench، ۱۹ خانهٔ خالی نشان‌دار بود؛ کلیک روی خانهٔ قهرمان `(2,2)` bench/placement/selection را تغییر نداد؛ کلیک واقعی روی خانهٔ آزاد `(0,0)` یک sword چید و اثر summon تا `0.18/0.68s` فعال ماند. بعد از پایان اثر، sword visible بود. با دو نیروی reserve و کلیک Ready، دو واحد auto-place شدند و `phase=resolve` شد؛ capture ثبت‌کنندهٔ ۷ اثر staggered دو تیم بود. پس از پایان، `summonVfxCount=0` و `activeSummons=0`؛ overflow=false و eventهای `console:error`، `pageerror` و `requestfailed` خالی بودند. screenshotها: `battlefield-placement-summon.png` و `battlefield-combat-summon.png`. | seed bench از `giveUnits()` debug hook است؛ انتخاب/کلیک placement و Ready تعاملی بودند. یک viewport هدلس است، نه آزمون موبایل، screen reader، timing دستگاه واقعی یا playtest. جزئیات در `14-battlefield-evidence.md`. |
| M10 | همان runner و Vite `5183` در viewport landscape `844×390`. Play→plan؛ rotation overlay خاموش، document دقیقاً `844×390` و بدون overflow، stage border box `562×374` (ناحیهٔ داخلی `560×372`) و timer `82×29`. ۱۹ خانه خالی بود؛ کلیک canvas در `(403.07,156.63)` به raycast خانهٔ `(0,0)` رسید و sword چید؛ summon در capture `0.12/0.68s` فعال بود و بعداً پاک شد، درحالی‌که unit visible ماند. Ready یک reserve دیگر را چید؛ combat وارد `resolve` شد و capture شش summon effect staggered دو تیم را داشت. در پایان `summonVfxCount=0`, `activeSummons=0`; `console:error`, `pageerror` و `requestfailed` خالی بودند. screenshotها: `battlefield-placement-summon-landscape.png` و `battlefield-combat-summon-landscape.png`. | هدلس Chromium با viewport شبیه‌سازی‌شده است، نه گوشی/لمس واقعی؛ یک اندازهٔ افقی و یک نشست. جزئیات در `14-battlefield-evidence.md`. |
| M11 | Puppeteer Core `24.43.1`, Headless Chromium `158.0.8127.0` / SwiftShader, Vite `8.4.1` (`5183`), `isMobile=true`, `hasTouch=true`, `deviceScaleFactor=1`, viewport `844×390`. `pointerdown` با `pointerType=touch` روی Play، bench، canvas و Ready ثبت شد. ۱۹ خانه خالی؛ tap روی خانهٔ `(0,0)` یک sword چید و VFX تا `0.12/0.68s` فعال بود؛ پس از cleanup واحد visible ماند. tap روی Ready فاز `resolve` و شش اثر staggered دو تیم را نشان داد؛ در پایان `summonVfxCount=0` و `activeSummons=0`. viewport و document هم‌اندازه و بدون overflow، rotate overlay خاموش؛ `console:error`, `pageerror` و `requestfailed` خالی بودند. screenshotها: `battlefield-touch-placement-landscape.png` و `battlefield-touch-combat-landscape.png`. | touch emulation در هدلس است و آزمون سخت‌افزار، OS، gestureهای واقعی یا latency موبایل نیست. جزئیات در `14-battlefield-evidence.md`. |
| M12 | QA صفحه‌کلید با Puppeteer Core `24.43.1`, `@sparticuz/chromium` `158.0.0` / Headless Chromium `158.0.8127.0` / SwiftShader, Vite `8.4.1` (`5183`), viewport `1280×720`. پس از Play، `giveUnits(2)` فقط fixture صف بود. `Tab` از focus بازگشتی `spinBtn` به `nudgeBtn`، bench و سپس spellها/Ready/grid رفت؛ Enter کارت را انتخاب کرد. Grid دارای ۵ ردیف ×۴ ستون، ۲۰ `gridcell` و ۲۰ دکمه، فقط یک `tabindex=0` بود. چهار جهت حرکت و clamp لبه‌ها تأیید شدند؛ `Space` یک sword در `(0,0)` چید، Enter آن را به bench برگرداند و Escape انتخاب را لغو کرد و focus را نگه داشت. Enter روی قهرمان ثابت `(2,2)` placement را رد کرد و انتخاب را حفظ کرد؛ `aria-disabled` و live announcement به‌روز شدند. document/viewport `1280×720` و بدون overflow؛ `console:error`, `pageerror` و `requestfailed` خالی. screenshot: `battlefield-keyboard-focus.png`. | keyboard events در هدلس مصنوعی‌اند؛ Play با کلیک و bench با debug fixture شروع شد. آزمون صفحه‌کلید/دستگاه فیزیکی، screen reader یا usability انسانی نیست؛ جزئیات در `14-battlefield-evidence.md`. |
| M13 | QA keyboard dialog و Chrome AX tree با Puppeteer Core `24.43.1`, `@sparticuz/chromium` `158.0.0` / Headless Chromium `158.0.8127.0` / SwiftShader, Vite dev `8.4.1` (`5183`) و build preview از `docs` (`5193`), viewport `1280×720`. Tab از body به `navStore → lobbyAudioBtn → navHeroes`; Enter dialog را با focus روی «بازگشت به لابی» باز کرد (`role=dialog`, `aria-modal=true`, title reference, home inert و `aria-expanded=true`). Shift+Tab/Tab از ابتدا و انتهای modal wrap شدند. Volt با Enter preview شد (`aria-pressed=true`؛ هنوز ذخیره نشده)، با Tab معکوس به confirm رسید و Enter آن را ذخیره کرد؛ focus به `navHeroes` بازگشت. Preview روی Bruno و Escape تغییر ذخیره‌نشده را لغو کرد و focus را بازگرداند. AX tree اولیه SVG path data و `fill=/stroke-width` پرتره را به accessible name سه کارت اضافه می‌کرد؛ `aria-hidden=true` به wrapper تزئینی `.heroCardPortrait` افزوده شد. snapshot تکراری نام‌های تمیز شامل role، وضعیت فعال، اسم و آمار را تأیید کرد؛ همین AX-name, wrap, preview/Escape smoke روی build preview نیز pass شد و bundle `index-BUnWTTzD.js` بار شد. `console:error`, `pageerror`, `requestfailed` خالی. screenshot: `hero-roster-keyboard-dialog.png`. | Chrome AX tree snapshot آزمون screen reader نیست؛ هدلس، یک viewport، بدون کیبورد فیزیکی یا usability انسانی. جزئیات و نام‌های نهایی در `13-hero-roster-evidence.md`. |
| M14 | QA هشت dialog و یک لایهٔ modal چرخش (۹ سطح) روی build preview از `docs` (`5193`), Puppeteer Core `24.43.1`, `@sparticuz/chromium` `158.0.0` / Headless Chromium `158.0.8127.0` / SwiftShader, viewportهای `1280×720` و `390×844`. Chrome AX tree برای `storeScreen`, `onlineScreen`, `upgScreen`, `customScreen`, `howScreen`, `heroScreen`, `upScreen`, `resultScreen` و `rotate`، role/name مورد انتظار و modal=true را تأیید کرد. شش dialog لابی: home inert و aria-expanded هنگام بازبودن، focus اولیه، wrap با Tab/Shift+Tab و Escape با بازگشت focus به trigger آزموده شدند؛ گزینهٔ میان‌راندی با صفحه‌کلید انتخاب و focus به `spinBtn` برگشت؛ Result با Escape باز ماند و اقدام خانه focus را به `navStore` بازگرداند. لایهٔ چرخش با عنوان/توضیح، `homeScreen` و battle inert، focus trap روی دکمهٔ ادامه و بازگشت به `spinBtn` بررسی شد؛ Escape آن را نمی‌بندد. چهار نام بستهٔ خرید یکتا شدند: «خرید سکه، کیسهٔ کوچک، مجموع ۳۰۰ سکه»، «خرید سکه، صندوق جنگی، مجموع ۹۵۰ سکه»، «خرید سکه، خزانهٔ آرنا، مجموع ۲۲۵۰ سکه»، «خرید سکه، گنجینهٔ قهرمان، مجموع ۵۱۰۰ سکه»؛ نام چهار ارتقای دائم نیز stat و هزینهٔ ۵۵ سکه را مشخص کرد. دکمه‌های ظاهر (۲۵ مورد)، کارت‌های roster/mid-round و نتیجه نام‌دار و متمایز بودند. خطای console/page/request خالی. screenshotها: `dialog-accessibility-store.png`, `dialog-accessibility-midround.png`, `dialog-accessibility-result.png`, `dialog-accessibility-rotate.png`; جزئیات در `15-modal-dialog-accessibility-evidence.md`. | Headless و رویداد صفحه‌کلید مصنوعی در دو viewport شبیه‌سازی‌شده است؛ Chrome AX tree جای screen reader نیست و آزمون دستگاه فیزیکی، assistive tech یا playtest انسانی انجام نشده. ارتقای میان‌راندی و نتیجه با fixture موجود در `window.__game` به حالت آزمون رفتند، نه playthrough طبیعی؛ خرید/پرداخت اجرا نشد. |
| M15 | در زمان ممیزی، GitHub Pages API وضعیت `built`, URL عمومی `https://rayavc099.github.io/newgameljfkvbkjdfbnldfk/`, منبع شاخهٔ `arena/6e8c0003-newgameljfkvbkjdfbnldfk` پوشهٔ `/docs` و HTTPS را تأیید کرد؛ deployment `8316914479` برای commit `e12928a6f46ce5906ae8be8b3eadfdbfd71f8edb` و run `47577754825` موفق بود. برای path واقعی پروژه، `docs/` با `base: './'` روی harness static در `/newgameljfkvbkjdfbnldfk/` ارائه شد؛ Headless Chromium `158.0.8127.0` / SwiftShader و Puppeteer Core `24.43.1` در `1280×720`: ۴۱ درخواست HTTP(S)، ۴۰ path یکتا، ۱۰/۱۰ مدل، canvas و فونت Vazirmatn موفق؛ هیچ درخواست بیرونی، 4xx/5xx، request failure یا خطای console/page نبود. فروشگاه در همان prefix باز شد و accessible name/aria-modal/inert/escape-return بررسی شد. ۲۳ `blob:` آدرس تولید محلی GLTFLoader هستند، نه درخواست شبکه. جزئیات در `16-github-pages-validation.md`. | محدودیت sandbox اجازهٔ fetch مستقیم `github.io` را نمی‌دهد؛ وضعیت deployment از GitHub API و path prefix از artifact محلی بررسی شد، نه مرور مستقیم public site. آزمون فیزیکی/شبکهٔ کاربر انجام نشده است. |
| M16 | Build guard در `tools/validate-build.js` که انتهای `npm run build` اجرا می‌شود: `vite.config.js` باید `base: './'` داشته باشد؛ URLهای bundle در HTML و URLهای محلی CSS باید relative و موجود باشند. اجرای build: ۵۴ فایل `public/`، ۱۰ model character، ۱۴ dungeon prop، ۹ فایل صوتی یکتا، سه subset فونت Vazirmatn، license، هفت UI texture، `.nojekyll` و نبود Google Fonts را pass کرد. workflow `.github/workflows/pages-validation.yml` با `npm ci`, `npm run build` و تطبیق خروجی `docs/` موفق شد: push run `47706633368` و PR check `47706637712`، روی SHA `91ad44750964ed1e70645b9b0dd3fa49a3a70787`. پس از commit گزارش‌محور `83880dbcde37ffc9d4baf80104ed8cb5bc41b3df` نیز PR check `47706780122` موفق شد و Pages run `47706776113` با jobهای `build`/`deploy`/`report-build-status` pass شد؛ deployment `8333280704` برای همان SHA موفق بود و Pages API `built`, public/HTTPS و منبع branch `/docs` را تأیید کرد. | این regression guard فایل‌سیستم/build است، نه آزمون browser یا دسترسی مستقیم به public `github.io`; آزمون subpath هدلس و محدودیت شبکه در `[M15]` و `16-github-pages-validation.md` ثبت است. |

---

## گروه A — بنچمارک بازار و ریتنشن

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S1 | https://www.innovecsgames.com/blog/mobile-game-retention-benchmarks/ | گزارش (خلاصهٔ GameAnalytics 2026) | صدک‌های D1/D7/D30، ۱۱٬۶۰۰ اپ، ۱۶ ژانر |
| S2 | https://www.gamepulse.studio/blogs/complete-guide-to-mobile-game-retention-analytics-understand-measure-and-optimize | راهنما | فرمول‌های D7/D30، اثر اجتماع |
| S3 | https://digitalmindsbpo.com/blog/mobile-game-retention-benchmarks/ | گزارش | جدول ریتنشن به تفکیک ژانر (AppsFlyer Q3 2022) |
| S4 | https://segwise.ai/blog/mobile-gaming-app-user-retention-strategies | گزارش | میانه‌های ۲۰۲۶ (۲۲٪/۴٪/<۱٪) |
| S5 | https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks | خلاصهٔ گزارش | طول جلسه، تعداد جلسه، تفکیک منطقه |

## گروه B — UA، CPI، ROAS

| # | منبع | نوع | نکته |
|---|---|---|---|
| S6 | https://business.mistplay.com/resources/user-acquisition-cost | گزارش | CPI به تفکیک پلتفرم/منطقه/ژانر |
| S7 | https://games.gg/news/mobile-game-marketing-costs-2027/ | URL کاتالوگی؛ در تاریخ audit ۲۰۲۶-۱۲-۰۱ برای استفادهٔ عددی معتبر نیست | مسیر URL به ۲۰۲۷ اشاره می‌کند؛ وجود/زمان انتشار و اعداد CPI باید مستقیم بررسی شوند؛ اعداد قبلی از این شناسه پس گرفته شدند |
| S8 | https://admiral.media/mobile-game-marketing-benchmarks/ | گزارش | بازهٔ CPI به تفکیک کانال |
| S9 | https://gamedevreports.substack.com/p/adjust-gaming-app-insights-report | خلاصهٔ Adjust 2026 | نسبت پرداختی/ارگانیک، IPM، CPC |
| S10 | https://liftoff.ai/2025-casual-gaming-apps-report/ | گزارش | ROAS روز ۳۰، CPI کازینو |

## گروه C — رقبا و مکانیک

| # | منبع | نوع | نکته |
|---|---|---|---|
| S11 | https://store.steampowered.com/app/4459590/Slotbound/ | صفحهٔ رسمی Steam، دوباره در ۲۰۲۶-۱۲-۰۱ با همهٔ chunkها (۳/۳) خوانده شد | متن رسمی: تک‌نفره؛ ماشین ۳×۳، احضار/جذب/تکامل، Random Stats، Imprints، Items و Cores؛ system requirements و metadata. فروشگاه/متن تبلیغاتی است، نه ارزیابی مستقل؛ شمار review پویاست و برای KPI استفاده نمی‌شود. |
| S12 | https://www.gamemeca.com/en/view.php?gid=1783506 | گزارش GameMeca، کامل در ۲۰۲۶-۱۲-۰۱ (۱/۱)؛ متن انگلیسی برچسب ترجمهٔ AI دارد | چرخش ۳×۳→احضار، مصرف واحد اضافی برای evolve، relicها و تصاویر از ارائهٔ سازنده را توصیف می‌کند؛ برای mechanics فقط به‌عنوان editorial cross-check. خود مقالهٔ ۱۴ نوامبر ادعای release در ۱۳ اوت و review snapshot در ۱۴ اوت دارد، درحالی‌که Steam store page تاریخ عرضه را ۱۲ نوامبر نشان می‌دهد؛ همین ناسازگاری زمانی باعث می‌شود اعداد wishlists/review/approval آن برای تحلیل استفاده نشوند. منبع مستقل از سازنده است اما مطالعهٔ کاربری/آزمایشی نیست. |
| S13 | https://www.mobygames.com/game/273116/slotbound/ | فهرست بازی، fetch شد | توصیف رسمی/فرادادهٔ ژانر و بازی تک‌نفره |
| S14 | https://store.steampowered.com/news/app/4459590/view/683019270749159889 | خبر رسمی Steam، fetch شد | توسعه‌دهنده ۲۰۰٬۰۰۰ فروش در کمتر از یک هفته را اعلام می‌کند |
| S15 | https://store.steampowered.com/news/app/4459590/view/649241729050870626 | خبر رسمی Steam، fetch شد | توسعه‌دهنده ۱۰۰٬۰۰۰ فروش در سه روز و آپدیت‌های مبتنی بر بازخورد را اعلام می‌کند |

## گروه D — ریاضیات اسلات

| # | منبع | نوع | نکته |
|---|---|---|---|
| S20 | https://igaming.whimsygames.co/blog/slot-math-design-rtp-volatility-bonus-buy-and-megaways-mechanics-explained/ | راهنمای صنعتی | تیرهای نوسان، PAR sheet، الزامات آزمون |
| S21 | https://github.com/magicpotatooo/slot-math | مخزن مرجع | فرمول بسته RTP/نرخ برد/VI، تأیید سه‌روشی |
| S22 | https://github.com/YaEhley/slot-math-model | مخزن مرجع | نمونهٔ RTP ۹۵٫۹۹٪، SD ۳٫۸۱۴، خطای ±۱pp نیازمند ۴٫۳M چرخ |
| S23 | https://github.com/dimitrijemiladinovic/fruit-master-slot-math | مخزن مرجع | نمونهٔ RTP ۹۵٫۹۸۷۵٪، نرخ برد ۲۲٫۶۱٪ |
| S24 | https://scienceinsights.org/how-slot-machine-payouts-are-actually-programmed/ | تحلیل | ریل مجازی، همگرایی RTP با تعداد چرخ |

## گروه E — استانداردها و مراجع فنی (برای ادعای دقیق، نسخهٔ جاری را بررسی کن)

| # | منبع | نوع |
|---|---|---|
| S30 | https://www.w3.org/TR/WCAG22/ | استاندارد دسترس‌پذیری |
| S31 | https://developer.android.com/guide/topics/media/media3 | مستندات پلتفرم |
| S32 | https://www.khronos.org/gltf/ | Khronos glTF overview؛ واکشی کامل ۳/۳ در ۲۰۲۶-۱۲-۰۱ | استاندارد royalty-free برای توصیف و انتقال مدل/scene سه‌بعدی با glTF/GLB، extensions، tools و PBR/texture ecosystems؛ برای پایداری و pipeline asset، نه مدرک پرفورمنس خاص بازی. |
| S33 | https://threejs.org/docs/ | مستندات موتور |
| S34 | https://play.google.com/about/developer-content-policy/ | سیاست فروشگاه |
| S35 | https://support.google.com/googleplay/android-developer/answer/9859455 | Google Play Console Help: Prepare your app for review، واکشی کامل ۳/۳ در ۲۰۲۶-۱۲-۰۱ | راهنمای declarations مربوط به privacy policy، ads، sign-in/access instructions، target audience/content، permissions و rating؛ platform-policy guidance, نه مشاورهٔ حقوقی و نه تست محصول. الزامات جاری باید پیش از انتشار دوباره بررسی شوند. |
| S36 | https://developer.android.com/topic/performance/vitals | معیارهای کارایی |

## گروه F — دارایی‌های CC0 استفاده‌شده (همه از گیت‌هاب)

| # | منبع | لایسنس |
|---|---|---|
| S40 | https://github.com/shorepine/kenney | CC0 (آینهٔ Kenney) |
| S41 | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 | CC0 |
| S42 | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 | CC0 |
| S43 | https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 | CC0 |
| S44 | https://github.com/ismetcabbar9-oss/kenney-audio-assets | CC0 (آینهٔ Kenney) |

---

## گروه G — صف انتظار (منابعی که در فازهای بعدی بررسی می‌شوند)

هدف: رسیدن به ۵۰۰ منبع. دسته‌بندی برنامه‌ریزی‌شده:

| دسته | تعداد هدف | موضوع |
|---|---|---|
| G1 | ۶۰ | ریتنشن و لایو‌اوپس (GameAnalytics, Sensor Tower, Deconstructor of Fun, Naavik) |
| G2 | ۵۰ | اقتصاد بازی و مونتیزیشن (GDC talks, Machinations docs, Kongregate/Kong blog) |
| G3 | ۴۰ | طراحی نوبتی و اسلات (PAR sheets عمومی, RG frameworks, NGC reports) |
| G4 | ۴۵ | مچ‌میکینگ و رتبه‌بندی (Microsoft TrueSkill paper, Glicko paper, Elo 1978) |
| G5 | ۴۰ | UX موبایل و دسترس‌پذیری (Nielsen Norman, Game Accessibility Guidelines, WCAG) |
| G6 | ۳۵ | گرافیک و پایپ‌لاین سه‌بعدی (glTF spec, Khronos, three.js docs, Google perf) |
| G7 | ۳۰ | صدا و موسیقی تعاملی (Wwise/FMOD docs, GDC audio talks) |
| G8 | ۳۵ | زیرساخت و نت‌کد (lockstep, rollback, authoritative server, Nakama/Photon docs) |
| G9 | ۴۰ | تحلیل داده و A/B (Amplitude/Mixpanel playbooks, growth loops) |
| G10 | ۳۵ | بازار ایران/خاورمیانه (کافه‌بازار، مایکت، الزامات محلی، RTL) |
| G11 | ۴۰ | حقوقی و حریم خصوصی (GDPR, COPPA, Google Play families policy) |
| G12 | ۵۰ | تحلیل Slotbound به‌عنوان مرجع اصلی؛ TFT، Hearthstone BG، Marvel Snap، Luck be a Landlord، Balatro و Brawl Stars فقط برای زیرسیستم‌های مشخص |
| **جمع** | **۵۰۰** | |

---

## گروه H — کاتالوگ نامزدهای فنی (یک‌به‌یک fetch نشده‌اند؛ وضعیت/محتوا باید پیش از استفاده بررسی شود)

| # | منبع |
|---|---|
| S50 | https://github.com/blender/blender |
| S51 | https://github.com/KhronosGroup/glTF-Blender-IO |
| S52 | https://github.com/mrdoob/three.js |
| S53 | https://github.com/donmccurdy/glTF-Transform |
| S54 | https://github.com/zeux/meshoptimizer |
| S55 | https://github.com/google/draco |
| S56 | https://github.com/KhronosGroup/glTF-Sample-Assets |
| S57 | https://github.com/PixarAnimationStudios/OpenSubdiv |
| S58 | https://github.com/pmndrs/react-three-fiber |
| S59 | https://github.com/mrdoob/three.js/wiki |
| S60 | https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API |
| S61 | https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API |
| S62 | https://developers.google.com/web/fundamentals/performance/rendering |
| S63 | https://web.dev/articles/rail |
| S64 | https://developer.android.com/topic/performance/rendering |
| S65 | https://developer.android.com/games/optimize — Android Developers game performance guide, full 4/4 on 2026-12-01; Systrace, frame pacing, touch latency and thermal/power considerations; technical checklist only, not a benchmark of our build. |
| S66 | https://support.google.com/googleplay/android-developer/answer/9857753 |
| S67 | https://play.google.com/intl/en_us/about/developer-content-policy/ |
| S68 | https://gdpr-info.eu/ |
| S69 | https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa |
| S70 | https://www.w3.org/TR/WCAG22/ |
| S71 | https://gameaccessibilityguidelines.com/ |
| S72 | https://www.nngroup.com/articles/mobile-ux/ |
| S73 | https://material.io/design |
| S74 | https://developer.apple.com/design/human-interface-guidelines/ |
| S75 | https://learn.microsoft.com/en-us/gaming/gdk/ |
| S76 | https://docs.godotengine.org/en/stable/ |
| S77 | https://docs.unity3d.com/Manual/index.html |
| S78 | https://www.khronos.org/opengl/wiki/ |
| S79 | https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html |
| S80 | https://www.w3.org/TR/webgpu/ |
| S81 | https://heroiclabs.com/docs/ |
| S82 | https://doc.photonengine.com/ |
| S83 | https://github.com/colyseus/colyseus |
| S84 | https://github.com/boardgameio/boardgame.io |
| S85 | https://github.com/networkprotocol/yojimbo |
| S86 | https://github.com/mas-bandwidth/naughty |
| S87 | https://www.gamedeveloper.com/design |
| S88 | https://www.gdcvault.com/ |
| S89 | https://deconstructoroffun.com/ |
| S90 | https://naavik.co/ |
| S91 | https://www.sensortower.com/state-of-mobile |
| S92 | https://gameanalytics.com/reports/ |
| S93 | https://www.appsflyer.com/resources/reports/ |
| S94 | https://www.adjust.com/resources/ |
| S95 | https://www.liftoff.io/resources/ |
| S96 | https://www.deconstructoroffun.com/blog |
| S97 | https://machinations.io/ |
| S98 | https://www.gamasutra.com/ |
| S99 | https://www.reddit.com/r/gamedesign/wiki/index |

**جمع ردیف‌های شماره‌دار تا S99: ۸۲.** از این‌ها بخشی کاتالوگ مرجع است و نه شاهدِ fetch‌شده؛ منابع Slotbound در گروه C به‌طور مستقل بررسی شده‌اند.

---

## گروه I — کاتالوگ ۱۰۱ منبع تکمیلی (S100–S200)

> وضعیت: URL پایهٔ پایدار ثبت شده؛ تأیید تکتک در نوبت بعد انجام می‌شود. هیچ عددی از این گروه بدون تأیید در سند استفاده نشده است.

| # | منبع | موضوع |
|---|---|---|
| S100 | https://easings.net/ | مرجع منحنی‌های easing |
| S101 | https://cubic-bezier.com/ | ساخت و تست easing سفارشی |
| S102 | https://www.animationmentor.com/blog/12-principles-of-animation/ | ۱۲ اصل انیمیشن |
| S103 | https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function | easing در CSS |
| S104 | https://airbnb.io/lottie/ | انیمیشن برداری سبک |
| S105 | https://www.theatrejs.com/ | ترتیب‌دهی انیمیشن در مرورگر |
| S106 | https://gsap.com/docs/v3/ | GSAP timeline |
| S107 | https://animejs.com/ | anime.js |
| S108 | https://motion.dev/ | Motion (Framer) spring |
| S109 | https://github.com/pmndrs/react-spring | react-spring |
| S110 | https://threejs.org/docs/#manual/en/introduction/Animation-system | AnimationMixer |
| S111 | https://threejs.org/examples/#webgl_animation_skinning_blending | skin blending |
| S112 | https://docs.unity3d.com/Manual/AnimationOverview.html | Unity animation |
| S113 | https://docs.godotengine.org/en/stable/tutorials/animation/index.html | Godot AnimationTree |
| S114 | https://esotericsoftware.com/spine-in-depth | Spine 2D rigging |
| S115 | https://rive.app/ | Rive state machine |
| S116 | https://github.com/DragonBones/DragonBonesJS | DragonBones |
| S117 | https://www.youtube.com/watch?v=Fy0aCDmgnxg | Juice it or lose it |
| S118 | https://www.youtube.com/watch?v=AJdEqssNZ-U | The art of screenshake |
| S119 | https://www.gdcvault.com/play/1016487/Art-of-Screenshake | GDC screenshake |
| S120 | https://www.gdcvault.com/play/1022243/Animation-Bootcamp | GDC animation bootcamp |
| S121 | https://the12principles.com/ | ۱۲ اصل (مرجع تصویری) |
| S122 | https://www.gamedeveloper.com/design/game-feel-the-art-of-impact | Game feel / impact |
| S123 | https://en.wikipedia.org/wiki/Game_feel | Game feel |
| S124 | https://machinations.io/docs | مدل‌سازی اقتصاد بازی |
| S125 | https://glicko.net/glicko.html | Glicko / Glicko-2 |
| S126 | https://www.microsoft.com/en-us/research/project/trueskill-ranking-system/ | TrueSkill |
| S127 | https://github.com/vivekjoshy/openskill.py | OpenSkill |
| S128 | https://en.wikipedia.org/wiki/Elo_rating_system | Elo |
| S129 | https://www.eloratings.net/ | Elo در عمل |
| S130 | https://github.com/colyseus/colyseus | سرور اتاق multiplayer |
| S131 | https://github.com/heroiclabs/nakama | Nakama |
| S132 | https://firebase.google.com/docs/games | Firebase games |
| S133 | https://supabase.com/docs | Supabase |
| S134 | https://learn.microsoft.com/en-us/gaming/playfab/ | PlayFab |
| S135 | https://github.com/boardgameio/boardgame.io | state machine نوبتی |
| S136 | https://en.wikipedia.org/wiki/Lockstep_protocol | Lockstep |
| S137 | https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking | Networking منبع |
| S138 | https://www.gamedeveloper.com/programming/1500-archers-deterministic-lockstep | lockstep در عمل |
| S139 | https://web.dev/articles/rendering-performance | rendering perf |
| S140 | https://web.dev/articles/optimize-long-tasks | long tasks |
| S141 | https://developer.chrome.com/docs/devtools/performance/ | DevTools perf |
| S142 | https://developer.android.com/topic/performance/vitals/ | Android vitals |
| S143 | https://developer.android.com/topic/performance/power | مصرف باتری |
| S144 | https://developer.apple.com/documentation/metrickit | MetricKit |
| S145 | https://www.w3.org/TR/pointerevents3/ | Pointer Events |
| S146 | https://www.w3.org/TR/gamepad/ | Gamepad API |
| S147 | https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events | Pointer events |
| S148 | https://web.dev/articles/vibration | Vibration API |
| S149 | https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API | Vibration |
| S150 | https://web.dev/articles/audio-session | Audio session |
| S151 | https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_Web_Audio_API | Web Audio |
| S152 | https://www.w3.org/TR/webaudio/ | Web Audio spec |
| S153 | https://www.fmod.com/docs/ | FMOD docs |
| S154 | https://www.audiokinetic.com/library/ | Wwise docs |
| S155 | https://freesound.org/ | صدا CC |
| S156 | https://sonniss.com/gameaudiogdc | GDC audio bundle |
| S157 | https://kenney.nl/assets/category:Audio | Kenney audio |
| S158 | https://opengameart.org/ | OpenGameArt |
| S159 | https://quaternius.com/ | مدل‌های CC0 |
| S160 | https://poly.pizza/ | مدل CC0 |
| S161 | https://www.mixamo.com/ | انیمیشن انسانی |
| S162 | https://sketchfab.com/3d-models?features=downloadable&licenses=322a749bcfa841b29dff1e8a1bb74b0b | Sketchfab CC0 |
| S163 | https://kenney.nl/assets | Kenney assets |
| S164 | https://www.khronos.org/gltf/ | glTF |
| S165 | https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html | glTF 2.0 spec |
| S166 | https://github.com/KhronosGroup/glTF-Validator | glTF validator |
| S167 | https://gltf-viewer.donmccurdy.com/ | glTF viewer |
| S168 | https://threejs.org/examples/ | three.js examples |
| S169 | https://www.babylonjs.com/ | Babylon.js |
| S170 | https://playcanvas.com/ | PlayCanvas |
| S171 | https://docs.pixijs.io/ | PixiJS |
| S172 | https://capacitorjs.com/docs | Capacitor |
| S173 | https://cordova.apache.org/docs/en/latest/ | Cordova |
| S174 | https://developer.android.com/guide/topics/manifest/manifest-intro | Android manifest |
| S175 | https://developer.android.com/guide/topics/media/packages | Android media |
| S176 | https://developer.android.com/guide/playcore | Play Core |
| S177 | https://support.google.com/googleplay/android-developer/answer/9859348 | Play data safety |
| S178 | https://support.google.com/googleplay/android-developer/answer/9898842 | Play billing |
| S179 | https://developer.android.com/google/play/billing | Billing library |
| S180 | https://cafebazaar.ir/developers | کافه‌بازار توسعه‌دهنده |
| S181 | https://myket.ir/developers | مایکت توسعه‌دهنده |
| S182 | https://www.nngroup.com/articles/responsive-web-design-definition/ | NN/g |
| S183 | https://www.nngroup.com/articles/game-ux/ | Game UX |
| S184 | https://www.smashingmagazine.com/ | Smashing |
| S185 | https://alistapart.com/ | A List Apart |
| S186 | https://css-tricks.com/ | CSS-Tricks |
| S187 | https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch | OKLCH |
| S188 | https://www.w3.org/WAI/WCAG22/quickref/ | WCAG quickref |
| S189 | https://webaim.org/resources/contrastchecker/ | contrast checker |
| S190 | https://caniuse.com/ | پشتیبانی مرورگر |
| S191 | https://www.w3.org/International/articles/arabic-bidi/ | RTL/bidi |
| S192 | https://www.w3.org/International/tutorials/bidi-xhtml/ | bidi tutorial |
| S193 | https://fonts.google.com/variablefonts | فونت متغیر |
| S194 | https://github.com/rastikerdar/vazirmatn | فونت فارسی Vazirmatn |
| S195 | https://github.com/rastikerdar/sahel-font | فونت فارسی Sahel |
| S196 | https://deconstructoroffun.com/ | تحلیل F2P |
| S197 | https://naavik.co/deep-dives/ | Deep dives |
| S198 | https://mobilefreetoplay.com/ | Mobile F2P |
| S199 | https://www.pocketgamer.biz/ | خبر بازار موبایل |
| S200 | https://www.gamesindustry.biz/ | صنعت بازی |

**جمع فعلی: ۲۱۳ ردیف شماره‌دار (شناسه‌ها تا S230، با بازه‌های خالی). این ۲۱۳ ردیف را نباید ۲۳۰ منبع مستقل یا ۲۱۳ منبعِ سطح ۳ گزارش کرد.**

---

## گروه J — Slotbound، صفحات رسمی و مقایسه‌های محدود (ثبت‌شده در auditهای مورخ ۲۰۲۶-۱۲-۰۱)

> به‌روزرسانی ۲۰۲۶-۱۲-۰۱: S201–S202، S210، S212، S214–S220 در این نوبت با همهٔ chunkهای گزارش‌شده دوباره واکشی شدند. S203 یک News Hub است؛ S209، S211 و S213 در این نوبت واکشی نشدند. URLهای S204–S208 در refetch فعلی فقط shell/navigation دادند؛ خلاصهٔ قبلی حفظ است، اما hard-count `research/17` آن‌ها را تا دسترسی دوباره به متن کامل کنار می‌گذارد. صفحات رسمی برای ویژگی/اعلام توسعه‌دهنده‌اند، نه ارزیابی مستقل؛ شمار review، فروشگاه و کاربر پویاست و نباید به‌عنوان benchmark ثابت نقل شود.

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S201 | https://store.steampowered.com/app/4906570/Slotbound_Demo/ | صفحهٔ رسمی Steam Demo، دوباره در ۲۰۲۶-۱۲-۰۱ با همهٔ chunkها (۶/۶) خوانده شد | توضیح رسمی ۳×۳، summon/absorb، Random Stats، Imprints/Items/Cores؛ صفحه، Single-player، adjustable difficulty، save-anytime، custom volume، no QTE، play-at-own-pace، controller support و gallery را فهرست می‌کند. وزن کامل نمادها در صفحه نیست. Steam page یک source first-party است، نه معاینهٔ conformance یا user study؛ review counts پویاست و بخش نظرات هنگام fetch شامل تاریخ‌های پس از ۲۰۲۶-۱۲-۰۱ بود، بنابراین آمار و نظرات آینده‌دار در تحلیل به‌کار نمی‌روند. executable Demo اجرا نشده است. |
| S202 | https://steamcommunity.com/achievements/4459590 | دستاوردهای رسمی Steam Community، واکشی ۲۰۲۶-۱۲-۰۱، ۱/۱ | متن انگلیسیِ fetch‌شده شرایطی چون ۴+ winning line در یک spin، ۳+ line با یک Nudge، جذب، ۳ ستاره و summonهای چندتایی را دارد. این‌ها شرط دستاورد/قواعد اعلام‌شده‌اند؛ نرخ تکمیل پویا است و به‌عنوان retention یا prevalence تفسیر نمی‌شود. |
| S203 | https://store.steampowered.com/news/app/4459590 | News Hub رسمی Steam | نمایهٔ updateها و تاریخ‌ها؛ برای جزئیات هر تغییر به patch note مستقل همان نسخه رجوع شود. |
| S204 | https://store.steampowered.com/news/app/4459590/view/649241729050871367 | یادداشت رسمی Slotbound v1.0.1 | نشانگر تعداد wave تا refresh فروشگاه؛ میانبرهای Fate Stone/Reroll/Nudge و تنظیم‌پذیری Controls؛ پیمایش صفحهٔ تنظیمات. |
| S205 | https://store.steampowered.com/news/app/4459590/view/683019270749159972 | یادداشت رسمی Slotbound v1.0.2 | بهبود کارایی Endless و اصلاح mismatch tooltip آمادگی/نبرد؛ متن Odds Book شرط jackpot یکسان‌بودن هر ۹ خانه با شمارش Joker را روشن می‌کند. |
| S206 | https://store.steampowered.com/news/app/4459590/view/683019270749160268 | یادداشت رسمی Slotbound v1.0.3 | پنجرهٔ Damage Taken منبع shield/جان ازدست‌رفته را شرح می‌دهد؛ Collection از tab میدان باز و بر اساس faction فیلتر می‌شود؛ Give Up نتیجه/پاداش را روشن می‌کند. |
| S207 | https://store.steampowered.com/news/app/4459590/view/683019904491716727 | یادداشت رسمی Slotbound v1.0.4 (1) | باگ attack speed وابسته به FPS پایین و triggerهای چندهدفه؛ نیز ناوبری back و اشکال لبه/متن در نمایش. |
| S208 | https://store.steampowered.com/news/app/4459590/view/683019904491718498 | یادداشت رسمی Slotbound v1.0.4 (2) | اصلاح الگوی تکرارشوندهٔ reels در Hammer of Fate، دامنهٔ Overlord و فرمول Chain damage؛ patch note دربارهٔ قاعدهٔ update است، نه odds کل بازی. |
| S209 | https://teamfighttactics.leagueoflegends.com/en-us/ | صفحهٔ رسمی TFT، واکشی کامل ۱/۱ در ۲۰۲۶-۱۲-۰۱ | سایت معرفی، TFT را strategy auto-battler با drafting/deploy/upgrade و پلتفرم‌های PC/Mac/mobile معرفی می‌کند. Feed در صفحه شامل خبرهای Dec 2/3، بعد از تاریخ ممیزی بود؛ این‌ها در تحلیل امروز استفاده نمی‌شوند. صفحهٔ بازاریابی است، نه UX study. |
| S210 | https://teamfighttactics.leagueoflegends.com/en-us/news/game-updates/teamfight-tactics-patch-19-1/ | یادداشت رسمی TFT 19.1، واکشی ۲۰۲۶-۱۲-۰۱ با همهٔ chunkها (۶/۶) | قوانین unlockable units و shared pool، کاهش odds ظهور بعضی unlockables، encounterها، XP و موارد باگ/tooltip. صفحه شامل mid-patch updates تاریخ 2/7/8 Dec 2026 (بعد از تاریخ ارزیابی) است؛ این تغییرهای آینده‌دار از استدلال‌های «موجود در 1 Dec» جدا نگه داشته می‌شوند. Patch note یک تغییر رسمی است، نه آزمایش تعادل/retention. |
| S211 | https://marvelsnap.com/ | صفحهٔ رسمی Marvel Snap، واکشی کامل ۱/۱ در ۲۰۲۶-۱۲-۰۱ | معرفی سازنده: CCG با deck دوازده‌کارتی و بازی‌های کوتاه؛ linkهای توزیع PC/mobile. Latest News در صفحه یک update تاریخ 12/03/2026 داشت که بعد از زمان ممیزی است و کنار گذاشته شد. Marketing copy است، نه تحقیق دربارهٔ زمان/کیفیت match. |
| S212 | https://marvelsnap.com/patch-notes-november-17-2026/ | یادداشت رسمی Marvel Snap، واکشی کامل ۲/۲ در ۲۰۲۶-۱۲-۰۱ | بخش‌بندی shop (New Variants/Focused Shop)، بهبود جست‌وجوی Alliance، اجرای هم‌زمان دو mini-event و تغییر ترتیب trigger merge برای آزادکردن فضای طراحی؛ همراه bugfixهای UI/tap/trigger. شاهد تصمیم توسعه‌دهنده، نه آزمایش UX یا گواهی اثر. |
| S213 | https://hearthstone.blizzard.com/en-us/battlegrounds | صفحهٔ رسمی Hearthstone Battlegrounds | مرجع ثانویهٔ mode و معرفی؛ جزئیات مکانیک فقط از patch/متن مرتبط نتیجه شود. |
| S214 | https://hearthstone.blizzard.com/en-us/news/24315645/patch-372-is-now-live-battlegrounds-season-15-new-event-and-more | یادداشت رسمی Hearthstone patch 37.2، واکشی کامل ۲/۲ در ۲۰۲۶-۱۲-۰۱ | فصل ۱۵، keywordها (Resilient/Mission/Elemental Invocation)، tavern cards، rewards track و event schedule. تاریخ‌های event بعد از ۱ Dec برنامهٔ اعلام‌شده‌اند، نه رویدادهای انجام‌شده. صفحهٔ سازنده، نه مطالعهٔ اثر بر engagement. |
| S215 | https://store.steampowered.com/app/2427700/Backpack_Battles/ | صفحهٔ رسمی Steam، واکشی کامل ۳/۳ در ۲۰۲۶-۱۲-۰۱ | معرفی PvP inventory-management auto-battler؛ item shape/size/price/rarity، crafting و build placement، modes Unranked بدون timer، Ranked با equal-opponent framing، custom rules و timed lobbies. Store copy مشروط/بازاریابی است؛ Steam review counts پویا هستند و به عنوان retention evidence استفاده نمی‌شوند. |
| S216 | https://store.steampowered.com/app/1714040/Super_Auto_Pets/ | صفحهٔ رسمی Steam، واکشی کامل ۳/۳ در ۲۰۲۶-۱۲-۰۱ | Arena را multiplayer async بدون timer و Versus را multiplayer هم‌زمان ۸ نفره با تصمیم سریع معرفی می‌کند؛ standard/custom/weekly packs را تفکیک می‌کند. Store copy، نه آزمایش انتخاب mode یا retention؛ آمار review پویا است و استفاده نمی‌شود. |
| S217 | https://teamwoodgames.com/ | سایت رسمی سازندهٔ Super Auto Pets، واکشی کامل ۱/۱ در ۲۰۲۶-۱۲-۰۱ | صفحهٔ سازنده پیوندهای Browser, Steam, Android و iOS می‌دهد؛ شواهد توزیع پلتفرمی، نه کیفیت یا برابری featureها بین buildها. |
| S218 | https://supercell.com/brawlstars/en/ | صفحهٔ رسمی Brawl Stars، واکشی کامل ۲/۲ در ۲۰۲۶-۱۲-۰۱ | توضیح modeها شامل Duel یک‌به‌یک با سه Brawler برای هر بازیکن؛ صفحهٔ عمومی محصول است و screenshot/UI in-game یا تجربهٔ کاربر را ارزیابی نمی‌کند. تعداد Brawlers/modes به‌صورت تبلیغاتی و تغییرپذیر است. |
| S219 | https://store.steampowered.com/app/1404850/Luck_be_a_Landlord/ | صفحهٔ رسمی Steam Luck be a Landlord | roguelike deckbuilder تک‌نفره پیرامون ماشین اسلات؛ توضیح صفحه می‌گوید شامل قمار با پول واقعی یا microtransaction نیست. شناسهٔ صحیح 1404850 است؛ URL قدیمی 1568400 نامرتبط بود. |
| S220 | https://store.steampowered.com/app/2379780/Balatro/ | صفحهٔ رسمی Steam، واکشی کامل ۳/۳ در ۲۰۲۶-۱۲-۰۱ | صفحه Balatro را poker-inspired roguelike deckbuilder تک‌نفره معرفی می‌کند؛ hand/Joker/Deck و combo framing فقط برای مطالعهٔ synergy communication، نه انتقال poker rules یا اقتصاد. Review counts و tags متغیرند و KPI مستقل نیستند. |

**وضعیت re-fetch صفحات Slotbound:** S202 در ۲۰۲۶-۱۲-۰۱ با ۱/۱ chunk کامل شد. برای S204–S208، درخواست دوبارهٔ URLهای `store.steampowered.com/news/app/4459590/view/...` فقط shell/navigation برگرداند و URLهای `steamcommunity.com/games/4459590/announcements/detail/...` به index عمومی events ریدایرکت شدند. توضیح محتوای قبلی در جدول بالا از audit پیشین حفظ است، اما این پنج patch در hard-count دفتر 17 وارد نشده‌اند تا متن کامل دوباره قابل واکشی شود.

## گروه K — منابع فنی اولیه برای RNG و ریتینگ (بر پایهٔ ثبت مرورهای قبلی؛ این بازبینی دوباره واکشی نشد)

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S221 | https://csrc.nist.gov/pubs/sp/800/90/a/r1/final | NIST SP 800-90A Rev. 1 | توصیهٔ رسمی برای تولید random bits با DRBGهای مبتنی بر hash/block cipher؛ مرجع فنی، نه ادعای گواهی بازی. |
| S222 | https://www.rfc-editor.org/rfc/rfc4086.html | RFC 4086, Best Current Practice | خطاهای entropy و pseudo-randomness قابل‌حدس در سامانه‌های امنیتی؛ منبع عمومی برای threat model RNG. |
| S223 | https://www.microsoft.com/en-us/research/publication/trueskilltm-a-bayesian-skill-rating-system/ | مقالهٔ Microsoft Research/NeurIPS | TrueSkill عدم‌قطعیت skill را نگه می‌دارد و draw، چند شرکت‌کننده و نتیجهٔ team را مدل می‌کند؛ جایگزین پژوهشی Elo برای مقایسه. |
| S224 | https://www.glicko.net/glicko/glicko2.pdf | راهنمای رسمی نویسندهٔ Glicko-2 | rating، deviation و volatility؛ توصیه می‌کند روش با دادهٔ کاربرد واقعی آزموده شود و دورهٔ ریتینگ معمولاً حجم نسبتاً زیادی بازی داشته باشد. |

## گروه L — مرجع دیداری رابط ماشین اسلات (واکشی مستقیم در ۲۰۲۶-۱۲-۰۱)

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S225 | https://slotopaint.com/fantasy/ | صفحهٔ معرفی و تصاویر slot «Fantasy» | فقط برای سنجش کنتراست/خوانایی نمادها و سلسله‌مراتب کنترل؛ نمونهٔ ۵‌قرقره‌ای و قاب فانتزی آن به مکانیک یا هنر SlotBrawl منتقل نشد و هیچ assetی استفاده نشد. |

## گروه M — مراجع دیداری فهرست قهرمانان (audit مورخ ۲۰۲۶-۱۲-۰۱)

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S226 | https://interfaceingame.com/screenshots/marvel-rivals-hero-selection/ | صفحهٔ آرشیو screenshot؛ واکشی مستقیم | صفحه یک Hero Selection screenshot و URL مستقیم تصویر را فهرست می‌کند؛ تصویر در این audit جداگانه pixel-audit نشد و برای ابعاد/رنگ تصمیمی از آن استخراج نشده است. هیچ assetی استفاده نشد. |
| S227 | https://www.reddit.com/r/Brawlstars/comments/1w1pmt0/new_brawler_selection_screen/ | نتیجهٔ تصویری Reddit؛ تصویر دیده شد، واکشی متن پست با HTTP 403 رد شد | thumbnail جفت‌تصویرهای roster قدیم/جدید Brawl Stars را نشان می‌دهد؛ فقط برای مشاهدهٔ portraitهای متفاوت در grid استفاده شد. شرح پست و مجوز تصویر تأیید نشد؛ هیچ assetی استفاده نشد. |

## گروه N — مراجع auto-battler و میدان تاکتیکی (audit مورخ ۲۰۲۶-۱۲-۰۱)

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S228 | https://play.google.com/store/apps/details?id=com.setr.autobattler | صفحهٔ Google Play بازی Setr's Auto Battler؛ واکشی مستقیم | متن سازنده بازی را auto-battler با تیم‌سازی در نوبت و نبرد خودکار معرفی می‌کند؛ gallery شامل صفحهٔ چیدمان و نبرد با نشان‌های stats/HP و کنترل سرعت است. صفحه مرجع مقایسهٔ خوانایی/حالت است، نه الگوی قاب یا asset. |
| S229 | https://pixeltwelve.com/guides/into-the-breach-beginner-guide-enemy-attacks-grid | راهنمای تصویری ثانویه؛ واکشی مستقیم در ۲۰۲۶-۱۲-۰۱ | مقالهٔ راهنما grid ایزومتریک، نشانگرهای قرمز حمله، Attack Order، اهداف اختیاری و Power Grid را توضیح می‌دهد. بازی مرجع turn-based و قابل‌دستوردهی است؛ telegraph/حملهٔ دستی از آن به auto-combat محصول منتقل نشد. تصویر ثالثی استفاده نشد. |
| S230 | https://dignitas.gg/articles/beginner-s-guide-to-teamfight-tactics | راهنمای ثالث Dignitas؛ واکشی مستقیم در ۲۰۲۶-۱۲-۰۱ | صفحه خرید/انتقال واحد از bench به board، نبرد خودکارِ بدون کنترل مستقیم و نوارهای HP/mana بالای واحدها را شرح می‌دهد. فقط comparator عمومی برای جدایی چیدمان/نبرد و خوانایی وضعیت واحد است؛ توازن، قواعد نسخهٔ جاری، layout یا assetی به SlotBrawl منتقل نشد. |

## گروه O — Patchهای رسمی رقبا (تکمیل‌شده در ۲۰۲۶-۱۲-۰۱)

| # | منبع | نوع | نکتهٔ محدود/قابل‌استفاده |
|---|---|---|---|
| S231 | https://store.steampowered.com/news/app/1046930/view/1696100248004282646 | Dota Underlords؛ patch رسمی Steam، ۲/۲ chunk | تغییر tier-odds آیتم در roundهای آغازین و round دهم؛ فقط شاهدِ تصمیم اعلام‌شدهٔ توسعه‌دهنده، نه دلیل بهینگی/عدالت یا اثر بازیکن. |
| S232 | https://store.steampowered.com/news/app/1046930/view/1696100248036799800 | Dota Underlords؛ patch رسمی Steam، ۲/۲ chunk | اصلاح رزرو خانه توسط Eul’s Scepter و balance/fixهای ability/alliance؛ patch note نرخ/شدت اثر یا تجربهٔ کاربر را نمی‌سنجد. |
| S233 | https://steamcommunity.com/games/2427700/announcements/detail/3872597312451744556 | Backpack Battles Patch 0.7.3، ۲/۲ chunk | recipe/balance، یک try اضافه در round 8 و correctionهای crafting/moving؛ ارتباط به اقتصاد/خطاهای قواعد، نه یافتهٔ کاربری. |
| S234 | https://steamcommunity.com/games/2427700/announcements/detail/520837042930712628 | Backpack Battles Patch 0.9.39، ۲/۲ chunk | balance pass با تغییر cooldown/speed/chance چند item؛ تصمیم سازنده است و اثر تجربی را ثابت نمی‌کند. |

## گروه P — راهنمای WAI/WCAG با محتوای کامل

> این صفحات راهنمای استاندارد/تکنیک هستند؛ هر کدام URL مستقل‌اند، ولی **مطالعهٔ تجربی یا ارزیابی SlotBrawl نیستند**.

| # | منبع | نوع | نکتهٔ استفاده‌شده |
|---|---|---|---|
| S235 | https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html | WAI Understanding, all chunks read | focus کیبورد باید به‌صورت قابل‌دیدن تشخیص‌پذیر باشد؛ راهنمای QA، نه audit خود محصول. |
| S236 | https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | WAI Understanding, all chunks read | راهنمای animation-from-interactions و گزینهٔ کاهش/خاموش‌کردن حرکت غیرضروری؛ criterion و استثناها باید با هدف conformance سنجیده شوند. |
| S237 | https://www.w3.org/WAI/WCAG22/Understanding/orientation.html | WAI Understanding, all chunks read | صفحه نباید جهت نمایش را بی‌دلیل محدود کند؛ چارچوب بررسی responsive/rotation. |
| S238 | https://www.w3.org/WAI/WCAG22/Understanding/keyboard-no-exception.html | WAI Understanding, all chunks read | معیار 2.1.3 سطح AAA است؛ با معیار AA صفحه‌کلید یکی نیست. |
| S239 | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | WAI Understanding, 5/5 | نسبت/فرمول contrast و موارد استثنا؛ مرجع استاندارد برای آزمون رنگ، نه مدرک پاس‌شدن palette محصول. |
| S240 | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | WAI Understanding, 4/4 | حداقل 24×24 CSS px و استثنای spacing؛ معیار WCAG برای pointer targets، نه آستانهٔ اثبات‌شدهٔ راحتی native Android. |
| S241 | https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html | WAI Understanding, 2/2 | دسترسی keyboard به عملکرد؛ باید با آزمون واقعی رابط تأیید شود. |
| S242 | https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html | WAI Understanding, 2/2 | ترتیب focus باید معنا و operability را نگه دارد؛ راهنمای آزمون است، نه نتیجهٔ فعلی محصول. |
| S243 | https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html | WAI Understanding, 2/2 | اطلاعاتی که با رنگ منتقل می‌شود به نشانهٔ دیگر هم نیاز دارد؛ کاربرد احتمالی برای تیم/rarety/status باید در خود UI بررسی شود. |
| S244 | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | WAI Understanding, 6/6 | reflow در viewportهای باریک و scope استثنای grid/دو‌بُعدی؛ معیار وب است و به canvas بازی باید با احتیاط تطبیق یابد. |

## گروه Q — مستندات فنی Multiplayer (تکمیل‌شده در ۲۰۲۶-۱۲-۰۱)

| # | منبع | نوع | نکتهٔ محدود/قابل‌استفاده |
|---|---|---|---|
| S245 | https://docs.colyseus.io/state | مستند رسمی Colyseus، state synchronization، ۲/۲ | Schema/ChangeTree تغییرها را track و patch می‌کند و callbackها در کلاینت تغییرها را منعکس می‌کنند؛ vendor docs، نه مقایسهٔ مستقل کارایی. |
| S246 | https://learn.microsoft.com/en-us/xbox/playfab/multiplayer/matchmaking/ | مستند Microsoft Learn، archive، ۲/۲ | ticket/queue/attributes و rule typeها از جمله difference و region؛ صفحه خودش archived است و به مستندات جدید اشاره می‌کند، پس پیش از پیاده‌سازی باید docs جاری Xbox بررسی شود. |
| S247 | https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/ | مستند رسمی Nakama، authoritative multiplayer، ۷/۷ | lifecycle/match loop/state/tick/messages را مستند می‌کند؛ vendor-specific، نه انتخاب معماری یا benchmark محصول. |
| S248 | https://heroiclabs.com/docs/nakama/concepts/multiplayer/ | مستند رسمی Nakama multiplayer، ۲/۲ | تفاوت active/passive turn-based، match listing و matchmaker؛ مراجع مفهومی، نه توصیهٔ vendor. |

## گروه R — پژوهش‌های تجربی و روش‌شناختی (واکشی کامل صفحه تا ۲۰۲۶-۱۲-۰۱)

> «صفحه کامل» در اینجا یعنی همهٔ chunkهای URL ثبت‌شده؛ در صفحات ناشر/PubMed که متن مقاله در دسترس نبود، تحلیل فقط بر abstract/metadata مجاز است. چند URL از یک مطالعه، مطالعه‌های مستقل اضافه نمی‌کنند. تعداد ۱۰ مطالعهٔ زیر در `research/17-competitive-source-audit.md` جدا از تعداد URL گزارش می‌شود؛ هیچ‌کدام آزمایش خود SlotBrawl نیستند.

| # | منبع | نوع و پوشش | نتیجهٔ مرتبط و محدودیت |
|---|---|---|---|
| S249 | https://dl.acm.org/doi/10.1145/3491102.3517642 | CHI 2022، صفحهٔ publisher، ۱۰/۱۰ chunk؛ فقط abstract/metadata و references به‌صورت کامل در دسترس | تحلیل ویدئویی ۳۵ سازوکار random reward و مصاحبه با ۱۴ بازیکن؛ مقاله می‌گوید عرضهٔ rewardهای نامطلوب/نسبت luck و skill بر برداشت اثر دارد. دامنه عمدتاً loot-box/RRM است؛ متن کامل PDF در این ممیزی fetch نشد و نتیجه مستقیماً به RNG رایگان SlotBrawl تعمیم نمی‌یابد. |
| S250 | https://dl.acm.org/doi/10.1145/2207676.2207687 | CHI 2012، صفحهٔ publisher، ۴/۴ chunk؛ abstract و صفحهٔ پروژهٔ نویسندگان نیز بازبینی شد (cross-post شمرده نمی‌شود) | آزمایش چندمتغیره روی بیش از ۴۵٬۰۰۰ بازیکن و ۳ بازی/۸ طراحی tutorial؛ اثرها با پیچیدگی بازی تفاوت داشتند، تا ۲۹٪ افزایش play time در پیچیده‌ترین بازی و نبود اثر معنادار در دو بازی ساده‌تر. Abstract، نه dataset مستقل یا benchmark برای SlotBrawl. |
| S251 | https://www.mdpi.com/2414-4088/4/3/41 | Multimodal Technologies and Interaction 2020، مقالهٔ open access کامل، ۹/۹ | در آزمایش آزمایشگاهی، ۴۰ نفر جذب و ۳۰ نفر پس از حذف artifactهای EDA تحلیل شدند. Tutorial در بازی ساده‌تر برای non-expertها perceived flow را بالا برد؛ expertها تفاوت معنادار نداشتند؛ flow با continuous-use intention همبستگی داشت. یک بازی، دورهٔ ۱۵ دقیقه‌ای و intent خودگزارشی است، نه retention رفتاری طولانی‌مدت. |
| S252 | https://pubmed.ncbi.nlm.nih.gov/18085976/ | PubMed، ۲/۲؛ abstract/metadata، نه full text | آزمایش آنلاین N=500 اثر interactivity را از perceived effectance و control جدا می‌کند؛ effectance مهم گزارش شده، رابطهٔ control پیچیده‌تر است. مقالهٔ ۲۰۰۷ است و آزمون RNG/Slotbound نیست. |
| S253 | https://pubsonline.informs.org/doi/10.1287/mnsc.2023.02957 | Management Science 2026، صفحهٔ publisher، ۶/۶؛ abstract و metadata، full-text PDF جداگانه خوانده نشد | مدل پویا engagement با heterogeneous skill و aversion to losing، سپس case study از chess platform؛ abstract بهبود 4–6% engagement یا 3% کاهش سهم bot در برابر SBMM را گزارش می‌کند. مدل/پلتفرم/مقیاس آن با محصول ما فرق دارد؛ برای policy محصول شاهد علّی مستقیم نیست. |
| S254 | https://pubmed.ncbi.nlm.nih.gov/38318006/ | PubMed، ۲/۲؛ abstract/metadata | مطالعهٔ دادهٔ تجاری ۴۲روزه در Everybody’s Marble: بیش از ۲۶۲٬۰۰۰ بازیکن و حدود ۶ میلیون match در متن abstract؛ اختلاف حریف و نتیجه با churn مرتبط است. دادهٔ observational و بازی/بازار/تعریف churn خاص است؛ علیت/قاعدهٔ «هر بازیکن را آسان‌تر کن» از آن نتیجه نمی‌شود. |
| S255 | https://arxiv.org/html/2602.17015 | Cinder preprint، HTML کامل، ۳/۳ | الگوریتم دو‌مرحله‌ای range overlap و Wasserstein/Sanction Score را با ۱۴۰ میلیون lobby-pairing شبیه‌سازی می‌کند. این simulation است، نه playtest؛ متن گزارش توزیع چوله به راست می‌دهد ولی conclusion آن را normal می‌نامد—ناسازگاری داخلی که قبل از نقل نیاز به بررسی دارد. |
| S256 | https://pubmed.ncbi.nlm.nih.gov/37338740/ | PubMed، ۲/۲؛ abstract/metadata | سه آزمایش مجموعاً N=249 در قرعه‌کشی، انتخاب میان proxy و random-number generator؛ نتایج از بعضی «prevention/illusion of control»ها پشتیبانی می‌کنند. مطالعه lottery proxy است، نه تجربهٔ ویدئوگیم یا UX slot. |
| S257 | https://pubmed.ncbi.nlm.nih.gov/31760581/ | PubMed، ۳/۳؛ abstract، metadata، شکل‌ها و references؛ مقالهٔ کامل در PMC جداگانه fetch نشد | دو مجموعهٔ آزمایش روی paid loot boxes؛ rarity با ارزش/برانگیختگی/urge بیشتر همراه بود. برتری rare reward در monetized loot boxes را نباید به نمادهای رایگان، غیرقابل‌خرید یا بدون cash-out یکی دانست؛ نمونه/جزئیات را از abstract این صفحه فراتر نبرید. |
| S258 | https://pubmed.ncbi.nlm.nih.gov/36202911/ | PubMed، ۲/۲؛ abstract/metadata | آزمایش ۱۵۳ شرکت‌کننده پس از ۲۰ دقیقهٔ gameplay، loot-box، fixed-reward و no-reward؛ برای post-game risk taking شواهد متوسط تا قوی به نفع null effect گزارش شده است. Counter-evidence محدود به کوتاه‌مدت و یک سنجهٔ ریسک است؛ نه retention، نه آسیب بلندمدت و نه SlotBrawl را می‌سنجد. |
| S259 | https://pubmed.ncbi.nlm.nih.gov/40945152/ | PubMed، ۴/۴؛ abstract/metadata/linked figures/references، نه full PMC article | Content analysis در کرهٔ جنوبی: ۹۰/۱۰۰ بازی پرفروش iPhone دارای paid loot boxes بودند؛ از آن‌ها ۸۴٫۴٪ probability افشا کردند، و دسترسی/برجستگی disclosureها نیاز به بهبود داشت. منبع policy-specific، نه UX آزمایشگاهی؛ نویسندهٔ اول، طبق بخش conflict of interest همان صفحه، چند مشاوره/پروژهٔ پولی مرتبط با حوزهٔ تنظیم‌گری داشته است. این ملاحظه در ارزیابی bias ثبت می‌شود. |

## گروه S — صفحات راهنمای دسترس‌پذیری WAI (تکمیل‌شده در ۲۰۲۶-۱۲-۰۱)

> صفحات Understanding زیر، استاندارد/راهنمایی هستند: URL منحصربه‌فرد می‌دهند، اما مطالعهٔ تجربی یا تست conformance خود SlotBrawl نیستند.

| # | منبع | نوع و پوشش | کاربرد محدود |
|---|---|---|---|
| S260 | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | WAI Understanding 1.4.11، 8/8 | 3:1 برای visual cues ضروری در control/state و graphic؛ focus/selection و adjacent-color reasoning؛ باید با UI واقعی و هدف conformance تطبیق یابد. |
| S261 | https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html | WAI Understanding 2.5.5 AAA، 2/2 | Criterion سطح AAA برای target 44×44 CSS px با استثناها؛ سخت‌گیرانه‌تر از 2.5.8 AA/24px. معیار وب است، نه قانون native Android یا دادهٔ preference. |
| S262 | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | WAI Understanding 2.4.11 AA، 3/3 | Focused control نباید به‌طور کامل زیر محتوای ساخته‌شده توسط نویسنده پنهان شود؛ sticky/header/modal/responsive UI QA. |
| S263 | https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html | WAI Understanding 4.1.3 AA، 3/3 | Status text بدون گرفتن focus باید به‌صورت programmatically determinable باشد؛ برای turn/result/loading/error announcements در prototype checklist. |
| S264 | https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html | WAI Understanding 2.5.3 A، 4/4 | Accessible name باید visible text label را شامل شود؛ برای voice control و text-to-speech، نه نتیجهٔ نام‌های موجود محصول. |
| S265 | https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html | WAI Understanding 3.3.1 A، 3/3 | خطای ورودی باید با متن شناسایی و توصیف شود؛ مفید برای فرم‌ها/ورودی داده، نه یک ارزیابی prototype. |
| S266 | https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html | WAI Understanding 2.5.1 A، 2/2 | Multipoint/path gesture باید جایگزین single-pointer ساده داشته باشد؛ برای drag, swipe و touch mapping. |
| S267 | https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html | WAI Understanding 2.5.4 A، 3/3 | Motion input باید conventional control داشته باشد و قابل disable باشد؛ فقط در صورت افزودن shake/tilt/camera gesture مطرح می‌شود. |
| S268 | https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html | WAI Understanding 1.4.2 A، 2/2 | Autoplay audio طولانی‌تر از 3 sec باید قابل pause/stop یا مستقل‌الصدا کنترل شود؛ توصیهٔ محصولی همچنان user-started audio است. |
| S269 | https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html | WAI Understanding 2.5.2 A، 2/2 | Prefer activation on pointer up, or an abort/undo/reversal; برای جلوگیری از لمس اشتباه در دکمه‌های حساس. |

## گروه T — پژوهش‌های تجربی، داده‌محور و مرورهای شواهد تکمیلی (تکمیل‌شده در ۲۰۲۶-۱۲-۰۱)

> همهٔ URLهای این گروه تا آخرین chunk اعلام‌شده خوانده شدند. در صفحات ACM با مسیر `doi/abs` فقط چکیده و metadata در دسترس بود؛ در آن موارد، ادعاها عمداً به سطح چکیده محدود شده‌اند. مقالهٔ مستقل را یک‌بار می‌شماریم؛ تعداد chunk یا mirror، تعداد مطالعه را بالا نمی‌برد.

| # | منبع | نوع و پوشش | یافتهٔ مرتبط و محدودیت |
|---|---|---|---|
| S270 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6636996/ | آزمایش Swap Game؛ PMC full text، ۸/۸ chunk | دست‌کاری قواعد و فرصت‌های برد/باخت بر برداشت انصاف اثر گذاشت. طراحی عمداً سهم مهارت را کمینه می‌کند؛ تعمیم به duel رقابتی واقعی، matchmaking یا عدالت SlotBrawl محدود است. |
| S271 | https://webm.ue.katowice.pl/strzelecki/papers/2021-tcgj.pdf | پیمایش بازیکنان PUBG؛ PDF مقالهٔ ۲۰۲۱، ۸/۸ chunk | ۱۲۸ بازیکن، ادراک randomness و سهم شانس در برد را گزارش کردند؛ پیمایش، نه دست‌کاری علّی یا تحلیل رفتار ثبت‌شده است. نمونه عمدتاً مرد، جوان و لهستانی است و مقاله در عدد یک ضریب playzone ناسازگاری داخلی دارد؛ آن عدد را برای محصول نقل نکن. |
| S272 | https://dl.acm.org/doi/abs/10.1145/3410404.3414248 | صفحهٔ ناشر ACM، چکیده/metadata، ۶/۶ chunk | تحلیل ۵۴۶ پست دربارهٔ ترجیح real-time در برابر turn-based در CRPG؛ دادهٔ اظهارنظر کاربران و یک genre-specific question است، نه آزمون preference برای SlotBrawl یا 1v1 هم‌زمان. |
| S273 | https://dl.acm.org/doi/abs/10.1145/2702123.2702242 | صفحهٔ ناشر ACM، چکیده/metadata، ۴/۴ chunk | آزمایش balancing در deathmatch یک‌به‌یک FPS؛ یک بازی و یک مکانیک/سیاست را می‌آزماید، پس نتیجه قانون عمومی برای matchmaking یا fairness نیست. |
| S274 | https://dl.acm.org/doi/abs/10.1145/3611065 | صفحهٔ ناشر ACM، چکیده/metadata، ۷/۷ chunk | آزمایش preregistered با N=309: مواجهه با draw متوازن‌تر ادراک شد، اما تغییر عینی balance رفتار را تغییر نداد. این تفکیک perception/behavior مفید است؛ طراحی مطالعه و بازی میزبان، پیش‌بینی محصولی نمی‌دهد. |
| S275 | https://dl.acm.org/doi/abs/10.1145/3311350.3347171 | صفحهٔ ناشر ACM، چکیده/metadata، ۶/۶ chunk | دو مطالعهٔ visual embellishment با N=40 و N=32؛ اثر بیشتر بر جذابیت/زیبایی بصری و محدودتر بر competence. تغییرات تزئینی را نباید با usability یا فهم قواعد یکی گرفت. |
| S276 | https://dl.acm.org/doi/fullHtml/10.1145/3613904.3642441 | مقالهٔ HTML ناشر ACM، ۱۷/۱۷ chunk | مطالعهٔ ۸ جفت/۱۶ نفر دربارهٔ هفت mechanic؛ agency، merit و fairness در ادراک مهم بودند. نمونه جوان، محلی و casual است؛ مصاحبه/مقیاس کوچک برای اولویت‌بندی پرسش مفید است، نه اثبات اثر در جمعیت وسیع. |
| S277 | https://pmc.ncbi.nlm.nih.gov/articles/PMC9676530/ | مطالعهٔ pilot آموزش بازی؛ PMC full text، ۱۰/۱۰ chunk | ۴۷ نفر؛ implicit tutorial کم‌خسته‌کننده‌تر ولی کم‌فایده‌تر ادراک شد و بیشتر سنجه‌های کلی تفاوت معنادار نداشتند. زمینهٔ آموزشی و pilot بودن، انتقال مستقیم به onboarding یک PvP game را محدود می‌کند. |
| S278 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5659622/ | آزمایش Foldit سه‌ستاره؛ PMC full text، ۶/۶ chunk | N=626؛ بعضی رفتارها پس از tutorial تغییر کرد، اما تفاوت retention گزارش نشد. Foldit بازی human-computation/puzzle است؛ رفتار و ماندگاری باید outcomeهای جدا تلقی شوند. |
| S279 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5069401/ | مرور usability بازی‌های gesture-based؛ PMC full text، ۱۳/۱۳ chunk | ده مطالعه و مجموعه‌ای ناهمگون از ابزارها/روش‌های ارزیابی، عمدتاً Kinect/Wii و بازی‌های توانبخشی را مرور می‌کند. این synthesis است، نه یازدهمین آزمایش مستقل؛ قدیمی‌بودن فناوری و ناهمگونی مانع استخراج آستانهٔ قابل‌انتقال است. |
| S280 | https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0361519 | مرور نظام‌مند و meta-analysis صدای بازی؛ PLOS full text، ۱۶/۱۶ chunk | شش مطالعه برای تجربهٔ مثبت، برآورد g=0.48؛ ناهمگنی متوسط و prediction interval شامل صفر است و برآورد/بازهٔ HKSJ باید با احتیاط گزارش شود. صدای محیطی امیدوارکننده‌تر از موسیقی افزوده بود، اما اثر به زمینه وابسته است و retention را نمی‌سنجد. این مرور، مطالعهٔ مستقل انسانی جدید به شمار نمی‌آید. |
| S281 | https://dl.acm.org/doi/fullHtml/10.1145/3411764.3445540 | مقالهٔ HTML ناشر ACM، ۱۱/۱۱ chunk | مصاحبه با ۲۸ نفر دربارهٔ agency در بازی‌های روایی؛ agency چندعاملی و وابسته به مکانیک، انتخاب و انتظار است. یادآوری گذشته و تمرکز بر روایت محدودیت دارند؛ از آن یک شاخص واحد یا اثر علّی برای duel استخراج نمی‌شود. |

## گروه U — راهنمایی‌های تکمیلی WAI/WCAG (تکمیل‌شده در ۲۰۲۶-۱۲-۰۱)

> این‌ها صفحات Understanding رسمی‌اند، نه مطالعات تجربی و نه ارزیابی conformance محصول. کاربردشان به بررسی دامنهٔ معیار در UI واقعی محدود است؛ Levelهای WCAG و استثناها باید جداگانه خوانده شوند.

| # | منبع | معیار/صفحهٔ کامل | کاربرد محدود در طراحی/QA |
|---|---|---|---|
| S282 | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-enhanced.html | WCAG 2.4.12, AAA؛ همهٔ chunkهای گزارش‌شده | حالت focus باید کاملاً از محتوای نویسنده پنهان/پوشیده نباشد؛ هدف سخت‌گیرانه‌تر از 2.4.11 است. در overlay و نوار چسبان بررسی شود. |
| S283 | https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html | WCAG 2.4.13, AAA؛ همهٔ chunkهای گزارش‌شده | حداقل اندازه/کنتراست شاخص focus را به معیار دقیق بدل می‌کند؛ خود صفحه ثابت نمی‌کند focus فعلی محصول مناسب است. |
| S284 | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | WCAG 2.5.7, AA؛ همهٔ chunkهای گزارش‌شده | برای drag باید راه تک‌اشاره‌ایِ بدون کشیدن وجود داشته باشد، مگر drag ضروری باشد؛ برای چیدن/جابه‌جایی واحدها گزینهٔ click/tap-select سپس مقصد را حفظ کن. |
| S285 | https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html | WCAG 1.4.13, AA؛ همهٔ chunkهای گزارش‌شده | محتوای اضافیِ hover/focus باید قابل dismiss، قابل pointer-hover و پایدار باشد؛ tooltip کارت‌ها را روی touch و keyboard هم قابل‌دسترسی طراحی کن. |
| S286 | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | WCAG 2.2.2, A؛ همهٔ chunkهای گزارش‌شده | حرکت/به‌روزرسانی خودکارِ ماندگار باید در دامنهٔ معیار کنترل شود؛ برای موشن‌های قابل‌توقف و اعلان‌های اتوماتیک، کاربرد را دقیقاً با استثناها بسنج. |
| S287 | https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html | WCAG 2.1.4, A؛ همهٔ chunkهای گزارش‌شده | میانبر تک‌حرفی باید خاموش، remap یا به focus یک جزء محدود شود؛ از تداخل حروف با ورودی متن و فناوری کمکی پیشگیری کن. |
| S288 | https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html | WCAG 3.2.6, A؛ همهٔ chunkهای گزارش‌شده | سازوکارهای کمک اگر در صفحات تکرار می‌شوند، در ترتیب نسبی ثابت نگه داشته شوند؛ راهنمای بازیکن را در UI پراکنده نکن. |
| S289 | https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html | WCAG 3.2.1, A؛ همهٔ chunkهای گزارش‌شده | صرف focus نباید context را بی‌هشدار عوض کند؛ tabbing روی انتخاب/پیش‌نمایش، شروع چرخش یا ناوبری ناخواسته trigger نشود. |
| S290 | https://www.w3.org/WAI/WCAG22/Understanding/on-input.html | WCAG 3.2.2, A؛ همهٔ chunkهای گزارش‌شده | تغییر مقدار یک کنترل نباید ناگهان context را عوض کند مگر انتظار آن روشن باشد؛ settings و فیلترها را قابل‌پیش‌بینی نگه دار. |
| S291 | https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html | WCAG 3.3.3, AA؛ همهٔ chunkهای گزارش‌شده | وقتی correction معلوم است، پیام خطا باید پیشنهاد اصلاح بدهد؛ فقط در مواردی که پیشنهاد واقعاً ایمن و صحیح است. |
| S292 | https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html | WCAG 3.3.2, A؛ همهٔ chunkهای گزارش‌شده | برای ورودی‌های موردنیاز label یا instruction فراهم کن؛ مثال‌ها، قالب‌های عددی و cost را پیش از confirm روشن کن. |
| S293 | https://www.w3.org/WAI/WCAG22/Understanding/concurrent-input-mechanisms.html | WCAG 2.5.6, AAA؛ همهٔ chunkهای گزارش‌شده | ورودی را بی‌دلیل به یک modality محدود نکن؛ pointer/touch/keyboard/assistive mechanisms را فقط با توجیه essential محدود کن. |

**شفافیت شمارش:** اکنون ۲۷۶ ردیف شماره‌دار در کاتالوگ S وجود دارد؛ این عدد به‌تنهایی کیفیت یا تکمیل audit را نشان نمی‌دهد. دفتر `research/17-competitive-source-audit.md` پس از canonical dedup، ۱۰۲ URL کامل و مرتبط را صریحاً ثبت می‌کند (نه ۲۷۶). در میان ۲۳ URL پژوهشی، ۲۰ انتشار اولیهٔ تجربی/داده‌محور، دو مرور شواهد (از جمله یک مرور نظام‌مند/meta-analysis) و یک پیش‌چاپ شبیه‌سازی/روش‌شناختی جدا هستند. ۱۲ URL راهنمای جدید S282–S293 استاندارد/تکنیکی‌اند و مطالعهٔ تازه‌ای اضافه نمی‌کنند. صفحات کامل، page mirrors و cross-postها در شمار مطالعات مستقل ادغام می‌شوند؛ S204–S208، Android Media3 با تاریخ پس از snapshot، و صفحات shell/partial بیرون از hard count می‌مانند. snapshot ممیزی ۲۰۲۶-۱۲-۰۱ است؛ خبرهای رسمی با تاریخ ۲، ۷ و ۸ دسامبر ۲۰۲۶ پس از این snapshot‌اند و برای وضعیت موجود در ۱ دسامبر استفاده نمی‌شوند.

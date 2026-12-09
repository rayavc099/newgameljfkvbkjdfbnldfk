# ۱۴. شواهد و QA میدان نبرد

> بازبینی: ۲۰۲۶-۱۲-۰۱ · بخش: زمین 1v1، چیدمان نیرو و حل خودکار نبرد · تغییر این مرحله عمداً محدود به خوانایی وضعیت فاز است؛ مکانیک یا قواعد نبرد تغییر نکرد.

## مراجع و مقایسه با baseline محلی

- `[S228]` صفحهٔ رسمی Google Play بازی **Setr's Auto Battler** مستقیم واکشی شد. متن محصول، تیم‌سازی در نوبت و نبرد خودکار را شرح می‌دهد؛ gallery دو نوع صفحهٔ چیدمان/نبرد را نشان می‌دهد. در تصاویر دیده‌شده، سرعت نبرد در بالا کنترل می‌شود و اطلاعات تیم/واحد با نشان‌های کوچک HP و stats پیرامون آرنا ارائه شده‌اند.
- `[S229]` راهنمای تصویری ثانویهٔ **Into the Breach** مستقیم واکشی شد. تصاویر/شرح آن grid ایزومتریک، خانه‌های قرمزِ telegraph حمله، Attack Order، Power Grid و اهداف مأموریت را برجسته می‌کنند. این بازی نوبتی است و بازیکن مستقیماً حرکت/حمله را انتخاب می‌کند؛ این نشانگرهای خطر را نباید عیناً به حل خودکار SlotBrawl منتقل کرد.
- `[S230]` راهنمای ثالث **Teamfight Tactics** در Dignitas مستقیم واکشی شد. متنش جدایی bench/چیدمان از نبرد خودکار، انتقال واحد از bench به board و نوارهای HP/mana بالای سر واحدها را توصیف می‌کند؛ فقط مقایسهٔ عمومی auto-battler است، نه مرجع قانون، آمار نسخهٔ جاری یا asset.
- `[C5]` مرور دیداری محدود Setr و Into the Breach را با baseline خود بازی مقایسه می‌کند. Setr مرجع فرعی برای تفکیک حالت آماده‌سازی از نبرد خودکار است، نه قاب pixel-art، چیدمان یا asset. Into the Breach فقط نمونه‌ای از تقدم grid و threat indicator در یک سیستم متفاوت است؛ قواعد و هشدار حملهٔ آن برای این gameplay مناسب نیست.
- Baseline محلی در `1280×720` و `844×390` ثبت شد. آرنای سه‌بعدی SlotBrawl از قبل مرزهای فیروزه‌ای/سرخابی دو تیم، grid چهارستون × پنج‌ردیف برای هر نیمه، کریستال، HUD سلامت دو طرف، تایمر و راهنمای زمینه‌ای انتخاب خانه داشت. هنگام انتخاب سرباز، ۱۹ خانهٔ خالی با نشان فیروزه‌ای مشخص می‌شوند؛ بنابراین بازطراحی زمین، افزودن attack preview یا تغییر مکانیک ضرورت نداشت.

| شاهد | چیزی که واقعاً دیده شد | کاربرد برای SlotBrawl |
|---|---|---|
| Setr's Auto Battler `[S228][C5]` | در صفحهٔ آماده‌سازی و نبرد، واحدها/stats، نام تیم و کنترل سرعت دیده می‌شوند؛ نبرد خودکار است. هنر پیکسلی/آرایش خطوط مختص همان بازی است. | حالت نبرد باید به‌آسانی از تایمر/آماده‌سازی قابل تشخیص باشد؛ سرعت‌دکمه یا قاب آن بازی اضافه نشود. |
| Into the Breach `[S229][C5]` | نمایش attack intent/ترتیب حمله کنار grid برای turn-based فرمان‌پذیر. | telegraph یا انتخاب حمله در فاز auto-resolve اضافه نشود؛ چیزی که بازیکن در این بازی کنترل نمی‌کند نباید به‌صورت «هشدار قابل‌اقدام» وعده داده شود. |
| Teamfight Tactics `[S230]` | راهنمای ثالث، خرید/انتقال واحد از bench به board، نبرد بدون کنترل مستقیم و نمایش HP/mana بالای واحد را شرح می‌دهد. | صرفاً مقایسهٔ ساختار عمومی auto-battler؛ قانون، HUD یا asset بازی دیگر اقتباس نشود. |
| baseline SlotBrawl `[M8]` | زمین و نشانگرهای چیدمان از قبل متمایز و خوانا هستند، اما بخش مرکزی HUD روی خود زمین فقط برچسب عمومی «زمان» دارد؛ نام فاز بیشتر به cabinet کنار ماشین اسلات وابسته است. | برچسب همان تایمر را با فاز جاری هم‌راستا کن؛ جای تازه‌ای اشغال نکن و اطلاعات موجود را دوباره‌کاری نکن. |

## تصمیم محدود طراحی

**فرضیهٔ طراحی:** اگر تایمر مرکزی هم‌زمان «چیدمان»، «نبرد» یا «ارتقا» را نام‌گذاری کند، تشخیص وضعیت جاری در لحظهٔ تمرکز روی میدان آسان‌تر می‌شود؛ این فرضیه با playtest اثبات نشده است.

- متن ثابت «زمان» در کپسول مرکزی تایمر با برچسب کوتاه فاز جایگزین شد: `چیدمان` با accent فیروزه‌ای، `نبرد` با accent سرخابی و `ارتقا` با accent بنفش.
- شمارش‌معکوس، ابعاد و محل تایمر دست‌نخورده ماندند. label برای جلوگیری از هم‌پوشانی با شمارشگر در نمایش landscape کوچک‌تر شد؛ فاصلهٔ واقعی در viewport آزمون اندازه‌گیری شد.
- برچسب دیداری `aria-hidden` است و نام دسترس‌پذیر خود timer هنگام transition به نام فاز به‌روز می‌شود.
- قابلیت، قانون، RNG، رفتار حریف، مدل/asset، زمان نبرد و layout زمین تغییر نکرد. هیچ تصویر/asset ثالثی وارد build یا Git نشد؛ ظاهر SlotBrawl مستقل و از الگوی Clash Royale دور نگه داشته شد.

## QA و شواهد محلی

`[M8]` هدلس Chromium `158.0.8127.0` با SwiftShader روی Vite محلی (`5177`) اجرا شد؛ transition smoke فازها پس از build روی preview static (`4173`) نیز تکرار شد. برای screenshot تکرارپذیر، از مسیر Play و سپس debug hook موجود بازی برای ساختن/انتخاب یک سرباز استفاده شد؛ `ready()` فاز نبرد را آغاز کرد و برای آزمون label ارتقا، تایمر combat به صفر رسانده شد. این روش smoke فنی است، نه بازی با انسان.

`[M9]` QA تعاملی جداگانه با Puppeteer Core `24.43.1`، `@sparticuz/chromium` `158.0.0` (Headless Chromium `158.0.8127.0` / SwiftShader)، Vite محلی (`5183`) و viewport `1280×720` انجام شد. مسیر Play، انتخاب bench، کلیک واقعی canvas و دکمهٔ Ready استفاده شدند؛ hook موجود `giveUnits()` فقط bench را برای آزمون seed کرد، placement از `placeAt()` مستقیم فراخوانی نشد.

`[M10]` همان runner با viewport landscape `844×390` تکرار شد. سند `844×390` ماند، rotate overlay خاموش بود، stage border box `562×374` (ناحیهٔ داخلی `560×372`) و timer `82×29` بود؛ ۱۹ خانهٔ خالی `available` شدند. کلیک واقعی در `(403.07,156.63)` به raycast خانهٔ `(0,0)` رسید و sword چید. VFX در capture فعال و پس از اتمام پاک شد؛ خود unit visible ماند. با `Ready` یک reserve دیگر auto-place شد، `resolve` آغاز شد و capture شش summon effect staggered دو تیم را داشت؛ پس از پایان، `summonVfxCount=0` و `activeSummons=0` بود. overflow، `console:error`، `pageerror` و `requestfailed` دیده نشدند.

`[M11]` همان QA با Puppeteer Core `24.43.1` و Headless Chromium `158.0.8127.0` در emulation لمسی (`isMobile=true`, `hasTouch=true`, `deviceScaleFactor=1`, `844×390`) تکرار شد. `pointerdown` با `pointerType=touch` روی Play، کارت bench، canvas و Ready ثبت شد؛ tap خانهٔ خالی `(0,0)` نیرو چید و VFX را اجرا کرد. tap روی Ready به `resolve` رفت و VFX staggered دو تیم را فعال کرد؛ پس از cleanup، شمارنده‌ها صفر شدند و overflow/خطای console/page/request نداشتیم. این آزمون emulator است، نه گوشی فیزیکی.

`[M12]` مسیر تعاملی صفحه‌کلید با Puppeteer Core `24.43.1`، `@sparticuz/chromium` `158.0.0` (Headless Chromium `158.0.8127.0` / SwiftShader)، Vite `8.4.1` (`5183`) و viewport `1280×720` بررسی شد. پس از ورود به plan با کلیک Play، hook آزمایشی `giveUnits(2)` فقط دو کارت bench را seed کرد؛ انتخاب، جابه‌جایی focus، placement، بازگرداندن و لغو با رویدادهای `keyboard.press` در Puppeteer انجام شدند. از focus بازگشتی `spinBtn`، `Tab` به `nudgeBtn` و کارت اول صف رسید؛ `Enter` آن را انتخاب کرد و ادامهٔ Tab از کارت دوم، سه طلسم و Ready به نخستین خانهٔ grid رسید. ساختار در DOM شامل `role=grid` با ۵ ردیف و ۴ ستون، ۲۰ `gridcell`/دکمه و دقیقاً یک `tabindex=0` بود. جهت‌ها خانه‌به‌خانه حرکت کردند؛ مرز چپ، آخرین ستون و آخرین ردیف بدون wrap ماندند. `Space` شمشیر را در `(0,0)` چید و Enter آن را به صف بازگرداند؛ Escape انتخاب سپردار را پاک کرد و focus را روی خانه نگه داشت. Enter روی قهرمان ثابت `(2,2)` placement را رد کرد، انتخاب صف را حفظ کرد و `aria-disabled=true` و اعلان زندهٔ مناسب داشت. screenshot مسیر فوکوس: `research/screenshots/battlefield-keyboard-focus.png`.

- انتقال DOM و ARIA تأیید شد: `plan → چیدمان / «زمان باقی‌مانده برای چیدمان»`، `resolve → نبرد / «زمان باقی‌ماندهٔ نبرد»`، `roundEnd → ارتقا / «مرحلهٔ ارتقا»`. نشانگر focus روی خانهٔ قابل‌استفاده در screenshot M12 از طریق هایلایت سه‌بعدی میدان دیده می‌شود.
- در `844×390`، تایمر `82×29px` و ناحیهٔ داخلی stage `560×372px` بود (border box در M10 برابر `562×374px`)؛ سند `844×390` ماند و overflow افقی/عمودی دیده نشد. انتهای bounding box برچسب فاز `y=38` و ابتدای شمارشگر `y=40` ثبت شد؛ هم‌پوشانی نداشت.
- پس از انتخاب سرباز، ۱۹ خانهٔ خالی `available` شدند. کلیک روی خانهٔ قهرمانِ اشغال‌شده `(2,2)` مقدار bench (`2`)، تعداد نیروهای چیده‌شده (`1`) و انتخاب (`0`) را تغییر نداد. کلیک واقعی روی خانهٔ خالی `(0,0)` با raycast متناظر، یک `sword` چید؛ bench به `1` رسید و انتخاب پاک شد.
- در لحظهٔ capture، summon effect همان `sword` فعال بود (`elapsed=0.18s` از `duration=0.68s`)؛ screenshot حلقه/سیژیل summon را نشان می‌دهد. بعد از پایان VFX، `summonVfxCount=0` شد و واحد همچنان زنده و visible ماند.
- با دو نیروی reserve و کلیک `Ready`، فاز `resolve` آغاز و هر دو نیرو به‌طور خودکار چیده شدند؛ مجموع نیروهای بازیکن (با hero و واحد دستی) `4` شد. capture combat، VFXهای staggered هر دو تیم را نشان داد؛ پس از اتمام، `summonVfxCount=0` و `activeSummons=0` بود.
- overflow در `1280×720` دیده نشد؛ `console error`، `pageerror` و `requestfailed` خالی بودند. این smoke اثبات‌کنندهٔ تعادل/قواعد نبرد نیست.
- screenshotهای قبل/بعد در `research/screenshots/` نگه‌داری شده‌اند:
  - desktop چیدمان: [پیش از تغییر](screenshots/battlefield-before.png) · [پس از تغییر](screenshots/battlefield-after.png)
  - desktop نبرد: [پیش از تغییر](screenshots/battlefield-combat-before.png) · [پس از تغییر](screenshots/battlefield-combat-after.png)
  - landscape: [پیش از تغییر](screenshots/battlefield-before-landscape.png) · [پس از تغییر](screenshots/battlefield-after-landscape.png)
  - چیدمان خالی و VFX احضار: [کلیک/افکت summon](screenshots/battlefield-placement-summon.png)
  - ورود به auto-resolve: [افکت‌های summon دو تیم](screenshots/battlefield-combat-summon.png)
  - landscape `844×390`: [placement و VFX](screenshots/battlefield-placement-summon-landscape.png) · [VFX ورود به نبرد](screenshots/battlefield-combat-summon-landscape.png)
  - emulation لمسی `844×390`: [tap placement](screenshots/battlefield-touch-placement-landscape.png) · [tap Ready / نبرد](screenshots/battlefield-touch-combat-landscape.png)
  - keyboard QA در `1280×720`: [تمرکز صفحه‌کلید روی خانهٔ قابل‌استفاده](screenshots/battlefield-keyboard-focus.png)
- **شفافیت تاریخ تصویر:** نام فایل‌های قدیمی شامل `2026-12-01` بود، اما mtime نسخهٔ workspace و timestamp commit ذخیره‌کننده (`c0f778a`) به `2026-12-05` اشاره می‌کردند و metadata داخلی PNG هیچ زمان capture نداشت. چون این سرنخ‌ها زمان واقعی capture را اثبات نمی‌کنند، پسوند تاریخ از هر ۹ screenshot این سری (roster و battlefield) حذف شد؛ تاریخ capture تأییدنشده است. تاریخ بالای این گزارش تاریخ بازبینی است، نه ادعای timestamp هر تصویر.

## محدودیت و گام بعدی

Pixel Twelve مرجع ثانویه است، نه منبع رسمی سازنده؛ راهنمای TFT نیز مرجع ثالث است و نسخه/قواعد جاری را ثابت نمی‌کند. thumbnailهای image-search مربوط به TFT و Super Auto Pets فقط اکتشافی دیده شدند؛ نسخه و مجوز هر تصویر تأیید نشد، پس شاهد طراحی یا asset محصول محسوب نمی‌شوند. نتایج تصویری فروشگاه و صفحات اجتماعی نیز صرفاً برای مشاهدهٔ محدود UI بودند؛ هیچ تصویر/asset ثالثی وارد محصول نشد. مرورگر هدلس، viewportهای شبیه‌سازی‌شده، emulation لمسی و رویدادهای صفحه‌کلیدِ ساخته‌شده با Puppeteer نمی‌توانند عملکرد گوشی/صفحه‌کلید فیزیکی، screen reader، comfort در زمان بازی یا usability را ثابت کنند؛ M12 همچنین از کلیک Play و hook آزمایشی برای seed bench استفاده کرد. برای آن‌ها آزمون جداگانهٔ دستگاه، screen reader و playtest انسانی لازم است. تغییر محصول همچنان فقط خوانایی فاز تایمر است؛ هیچ ادعای بهبود retention، درک یا win-rate مطرح نمی‌شود.

منابع شماره‌دار در `SOURCES.md`، مقایسهٔ دیداری محدود در `[C5]` و روش/نتایج محلی در `[M8–M12]` ثبت شده‌اند.

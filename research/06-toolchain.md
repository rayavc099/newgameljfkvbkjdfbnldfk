# ۰۶ — زنجیرهٔ ابزار و assetهای واقعی prototype

> **مرز این audit:** وضعیت فایل‌های همین repo قابل‌بررسی است؛ releaseهای روز، تعداد star، دانلود از GitHub، قیمت و license سرویس‌های بیرونی دوباره بررسی نشده‌اند. آن اطلاعات تا مراجعهٔ مستقیم به منبع رسمی `TBD` است. نبود یک executable در sandbox محدودیت این محیط است، نه الزام معماری محصول.

---

## ۱. آنچه اکنون استفاده می‌شود

| جزء | شاهد در repo | وضعیت |
|---|---|---|
| Runtime | `package.json` / `package-lock.json`: Three.js `0.187.0` و Vite `8.4.0` | استفاده‌شده در prototype وب |
| Asset loading | `GLTFLoader` از `three/addons` در `src/main.js` | استفاده‌شده |
| Models | `public/models/` شامل GLB؛ `public/models/LICENSE.txt` مجموعه‌های KayKit Character Pack و Dungeon را نام می‌برد | فایل و license درج شده؛ provenance هر فایل جداگانه ثبت/بررسی شود |
| UI assets | `public/ui/` و فایل‌های تصویری | استفاده‌شده؛ منبع دقیق هر asset باید از license/provenance بررسی شود |
| Typography | `@fontsource-variable/vazirmatn@5.3.0` در `package.json`; import محلی در `src/main.js`; مجوز در `public/fonts/LICENSE.txt` | Vazirmatn Variable self-hosted؛ برای این فونت درخواست Google Fonts لازم نیست |
| SFX | `public/sfx/` همراه با `LICENSE.md`؛ کد در `src/main.js` نمونه‌های محلی را map می‌کند | استفاده‌شده؛ موسیقی در prototype تعریف نشده |
| Local math tool | `tools/slotsim.mjs` | فقط grid/line/sample؛ economy/RISK/duel outcome را پوشش نمی‌دهد |
| Build output | `vite.config.js` خروجی را به `docs/` می‌فرستد؛ `npm run build` سپس `tools/validate-build.js` را اجرا می‌کند | assertهای build برای فونت/مجوز محلی و URLهای نسبی UI؛ جایگزین browser smoke یا deploy نیست |

در این sandbox executableهای `blender` و `godot` در PATH نبودند؛ این فقط وضعیت همین محیط است، نه الزام معماری محصول. Assetهای موجود بدون اجرای Blender ساخته/دستکاری نشده‌اند.

## ۲. گزینه‌های آینده — تصمیم نشده

- **Blender/Blockbench:** مدل‌سازی یا اصلاح asset، در صورت نیاز به asset اختصاصی و وجود ابزار در محیط مناسب.
- **KayKit/Kenney/سایر packها:** فقط پس از بررسی license/provenance، کیفیت و fit بصری همان فایل؛ منبع یک pack به کل مجموعه تعمیم داده نمی‌شود.
- **glTF-Transform، Draco، Meshopt، KTX2/WebP:** نامزدهای بهینه‌سازی؛ انتخاب و ترتیب pipeline به asset profile/compatibility بستگی دارد.
- **AnimationMixer و clips موجود:** runtime از GLTF clips استفاده می‌کند؛ pipeline سفارشی rig/retarget هنوز انتخاب نشده.
- **`tools/duelsim`:** نیاز پیشنهادی پس از قفل ruleset؛ simulator باید خروجی settle، RISK، upgrades، combat، seat mirror و uncertainty را پوشش دهد.

## ۳. حجم و performance

حجم `public/` در این checkout تقریباً ۳۷MB است؛ این مقدار فقط اندازهٔ فایل‌های پروژه است، نه حجم نهایی download، transfer، decoded memory یا GPU memory. ادعای قبلی «۳۷→۱۵MB» و بودجهٔ هر کاراکتر/کل build از profile واقعی پشتیبانی نمی‌شد و پس گرفته می‌شود.

**مشاهدهٔ build و smoke test در این audit:** `npm run build` با موفقیت به `docs/` خروجی داد. Vite گزارش کرد: `index.html` برابر ۲۷٫۱۰kB (۷٫۷۹kB gzip)، CSS فونت ۱٫۴۴kB (۰٫۶۰kB gzip)، JavaScript bundle برابر ۶۹۹٫۱۰kB (۱۸۱٫۸۴kB gzip) و سه فایل WOFF2 به‌ترتیب ۴۶٫۳۰kB (Arabic)، ۳۴٫۵۲kB (Latin) و ۲۱٫۸۶kB (Latin-ext). هشدار chunk بزرگ‌تر از ۵۰۰kB هنوز هست. `tools/validate-build.js` حالا پس از هر build وجود سه subset فونت و مجوز OFL، نبود URLهای Google Fonts و نسبی‌بودن ارجاع‌های UI را assert می‌کند؛ این guard شبکه/browser را اجرا نمی‌کند. نصب پاک `npm ci` از lockfile، سپس build/guard و `node tools/slotsim.mjs` نیز موفق شدند؛ npm در همان اجرا ۰ آسیب‌پذیری گزارش کرد [M2] (خروجی لحظه‌ای audit، نه تضمین امنیتی دائمی). ارجاع‌های CSS به دارایی‌های public از `/ui/*.png` در source به URL نسبی `ui/*.png` در build تبدیل می‌شوند؛ آزمون Vite Preview و harness زیرمسیر، صفحه/script و هر هفت تصویر UI را با status 200 گرفتند.

**فونت و بررسی زیرمسیر:** درخواست Google Fonts پیش‌تر در sandbox با `ERR_CONNECTION_CLOSED` شکست خورد؛ وابستگی CDN حذف و `@fontsource-variable/vazirmatn@5.3.0` در `src/main.js` import شد. مجوز SIL Open Font License همراه فایل‌های پروژه در `public/fonts/LICENSE.txt` و خروجی `docs/fonts/LICENSE.txt` نگه‌داری می‌شود. در smoke نهایی headless Chromium 158.0.8127.0 با Puppeteer Core 25.19.0 و SwiftShader، `document.fonts.check` برای متن فارسی، لاتین و نویسهٔ Latin-ext مقدار true داشت و computed `font-family` شامل `Vazirmatn Variable` بود. هر سه WOFF2، هر هفت UI PNG و فایل license از static `docs/` زیر مسیر `/newgameljfkvbkjdfbnldfk/` با status 200 آمدند؛ plan و یک spin (۴→۳) موفق بود، canvas buffer/box هر دو ۱۰۴۸×۷۲۰ بودند، و هیچ درخواست HTTP(S) به میزبان بیرونی، uncaught JavaScript pageerror، خطای HTTP یا شکست درخواست محلی ثبت نشد [M1]. این harness محلی، deploy واقعی GitHub Pages نیست و M1 به‌تنهایی بازبینی بصری تایپوگرافی یا ماتریس واقعی مرورگر/دستگاه و قطع شبکه محسوب نمی‌شود. spot-check جداگانهٔ captureهای Home/plan در M4، خوانایی متن فارسی/لاتین را در هدلس دید؛ چند emoji/icon مربعِ glyph ناموجود بودند و پوشش fallback محیط نامعلوم ماند.

آزمون پیش از اصلاح resize، بافر canvas را ۱۲۰×۱۲۰ در برابر box نمایشی ۱۰۴۸×۷۲۰ یافت؛ `startMatch()` اکنون پس از آشکارشدن arena `onResize()` را اجرا می‌کند و آزمون مجدد بافر/box برابر ۱۰۴۸×۷۲۰ را دید. تلاش real-time اولیه در headless Chromium/SwiftShader طی ۲۵ ثانیهٔ زمان دیواری به `roundEnd/over` نرسید؛ نمونهٔ ۶ثانیه‌ای timer را از ۱۵٫۹۰ به ۱۵٫۳۲ رساند، نه benchmark دستگاه واقعی. یک اجرای smoke طبیعی [M3] با viewport کوچک `640×360` و `deviceScaleFactor=0.5`، پس از ورود به plan دکمهٔ Ready را بی‌درنگ و بدون spin/چیدن سرباز بازیکن زد. در تکرار اندازه‌گیری‌شده، stopwatch از Ready تا نتیجه `44.578s` ثبت کرد؛ combat واقعی کریستال بازیکن را نابود کرد (`pCrystal=0`, `eCrystal=130`)، `phase=over` شد و Result UI آمد؛ `combatTime≈1.55` باقی بود و خطای pageerror/HTTP یا شکست درخواست محلی ثبت نشد. این یک مسیر طبیعی bot-versus-hero تا نتیجه را تأیید می‌کند، اما پایان timer، چیدمان بازیکن، سه‌راند کامل، refresh-rate یا performance روی device را نمی‌آزماید. smoke تسریع‌شدهٔ جداگانه با `window.__game.fast(17)` و شش واحد آزمایشی نیز پیش‌تر `resolve→result` را با صفرکردن timer پوشش داده بود؛ آن مسیر debug به‌تنهایی timing واقعی را ثابت نمی‌کند. Android، performance و deploy واقعی Pages همچنان آزموده نشده‌اند؛ target بهینه‌سازی `TBD` است.

پیش از تعیین compression target، اندازهٔ فایل، زمان download/decode، peak memory، کیفیت تصویر، compatibility و frame-time را روی deviceهای هدف بسنج. هدف حجمی و performance budget محصول `TBD` است.

## ۴. ریسک و پذیرش

| ریسک | کنترل پیشنهادی |
|---|---|
| license/provenance asset نامشخص باشد | فایل، URL، نسخه و license را برای هر دارایی نگه‌دار و پیش از انتشار بازبینی کن |
| pruning کلیپ، animation لازم را حذف کند | whitelist کلیپ، تست loader و بررسی بصری پس از build |
| compression بافت/mesh روی device ناسازگار شود | feature detection و fallback؛ آزمایش روی device واقعی |
| اندازهٔ repo با اندازهٔ نصب اشتباه شود | download/build/decoded footprint را جدا گزارش کن |
| هدف ۹ انیمیشن یا ۹۰۰KB هر شخصیت از حدس وارد backlog شود | این targetهای قبلی پس گرفته شده‌اند؛ پس از profile عددگذاری شود |

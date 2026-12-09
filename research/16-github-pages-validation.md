# ۱۶. شواهد استقرار و مسیر GitHub Pages

> بازبینی: ۲۰۲۶-۱۲-۰۱ · دامنه: پیکربندی Pages، انتشار آخرین build تأییدشده و اجرای build زیر مسیر واقعی پروژه · روش: GitHub Pages/Deployments API به‌علاوهٔ هدلس روی نسخهٔ static buildشده؛ دریافت مستقیم دامنهٔ `github.io` از محیط این نشست ممکن نبود.

## پیکربندی و وضعیت انتشار در زمان ممیزی

GitHub Pages API برای مخزن `rayavc099/newgameljfkvbkjdfbnldfk` این وضعیت را برگرداند:

| کلید | نتیجه |
|---|---|
| URL عمومی | `https://rayavc099.github.io/newgameljfkvbkjdfbnldfk/` |
| وضعیت Pages | `built` |
| منبع | شاخهٔ `arena/6e8c0003-newgameljfkvbkjdfbnldfk`، پوشهٔ `/docs` |
| دسترسی / HTTPS | `public=true`، `https_enforced=true` |
| deployment بررسی‌شده | شناسهٔ `8316914479`، `state=success`، URL محیط همان Pages |
| commitِ آن deployment | `e12928a6f46ce5906ae8be8b3eadfdbfd71f8edb` |
| workflow | اجرای `47577754825` روی همان SHA؛ `build`, `report-build-status` و `deploy` هر سه موفق |

این بررسی metadata و وضعیت استقرار را از API رسمی GitHub خواند؛ `state=success` تأیید می‌کند job انتشار موفق بوده است، اما به‌تنهایی دریافت محتوای زنده از مرورگر بیرون از sandbox نیست.

## آزمون path زیر نام پروژه

در `vite.config.js` مقدار `base: './'` است، بنابراین HTML از URL نسبی `./assets/...` برای JavaScript/CSS استفاده می‌کند و مدل‌ها با مسیر نسبی `./models/...` لود می‌شوند. برای آزمودن همان قرارداد path که GitHub Pages به کار می‌برد، خروجی ساخته‌شدهٔ `docs/` با static HTTP harness روی مسیر زیر سرو شد:

`http://127.0.0.1:5194/newgameljfkvbkjdfbnldfk/`

Headless Chromium `158.0.8127.0` / SwiftShader و Puppeteer Core `24.43.1` در viewport `1280×720` اجرا شدند. مشاهده‌ها:

- برنامه در `/newgameljfkvbkjdfbnldfk/` بالا آمد؛ `<canvas>` حاضر بود و فونت self-hosted Vazirmatn بار شد.
- هر ۱۰ مدل قابل‌استفادهٔ بازی (`blaze`, `knight`, `barbarian`, `mage`, `rogue`, `hooded` و چهار skeleton) به وضعیت loaded رسیدند؛ دارایی‌های مدل و dungeon از `docs/models/` زیر همان prefix درخواست شدند.
- ۴۱ درخواست HTTP(S) از ۴۰ مسیر یکتا ثبت شد؛ هرکدام روی همان origin و زیر `/newgameljfkvbkjdfbnldfk/` بود. هیچ درخواست HTTP بیرونی انجام نشد. ۲۳ URL با scheme `blob:` خروجی محلی GLTFLoader برای دادهٔ تعبیه‌شده‌اند و درخواست شبکهٔ جداگانه نیستند.
- فروشگاه در همان path باز شد؛ AX name دکمهٔ صندوق جنگی «خرید سکه، صندوق جنگی، مجموع ۹۵۰ سکه» بود؛ `aria-modal=true`, inert لابی و `aria-expanded=true` مشاهده شدند. Escape، dialog را بست و focus به trigger بازگشت.
- HTTP 4xx/5xx، فایل گمشده، `requestfailed`، console error و page error ثبت نشد.

## محافظ خودکار build برای Pages

برای تکرارپذیرشدن همین قرارداد در CI، `tools/validate-build.js` گسترش یافت و بخشی از `npm run build` شد. workflow تازهٔ `.github/workflows/pages-validation.yml` روی تغییر فایل‌های برنامه، دارایی‌ها یا پیکربندی Pages اجرا می‌شود؛ `npm ci`، سپس `npm run build` را انجام می‌دهد و با `git diff --exit-code -- docs` بررسی می‌کند که خروجی commitشدهٔ Pages دقیقاً با build تازه هم‌خوان باشد. این workflow اعتبارسنجی build است؛ انتشار native GitHub Pages همچنان منبع branch `/docs` را deploy می‌کند.

Guard اکنون:

- `base: './'` را در `vite.config.js` الزام می‌کند؛ URLهای `src`/`href` در HTML buildشده و URLهای محلی CSS باید نسبی و موجود باشند.
- کپی‌شدن همهٔ ۵۴ فایل `public/` به `docs/` را بررسی می‌کند.
- وجود ۱۰ مسیر `MODEL_FILES`، ۱۴ مدل dungeon در `PROP_FILES` و ۹ فایل صوتی یکتا در `docs/` را از روی فهرست‌های source بررسی می‌کند.
- کنترل‌های قبلی فونت self-hosted، license، هفت texture اصلی UI، `.nojekyll` و نبود Google Fonts را حفظ می‌کند.

پس از اضافه‌شدن این guard، اجرای محلی `npm run build` موفق شد و پیام تأیید را چاپ کرد. این تست بدون dependency مرورگر اجرا می‌شود و مکمل آزمون هدلس subpath است؛ جانشین browser-test، اتصال واقعی public site یا device-test نیست.

## نتیجهٔ CI و انتشار commit اعتبارسنجی

Commit `91ad44750964ed1e70645b9b0dd3fa49a3a70787` با workflow و به‌روزرسانی گزارش‌ها روی شاخهٔ کاری push شد. GitHub Check برای رویداد PR با run شمارهٔ `47706637712` و اجرای push با run شمارهٔ `47706633368` هر دو موفق شدند؛ job «Rebuild and verify docs/» گام‌های `npm ci`، `npm run build`، تطبیق `docs/` tracked و بررسی فایل‌های تولیدی untracked را با موفقیت گذراند.

انتشار Pages به‌صورت مستقل در run `47706632202` انجام شد و jobهای `build`، `deploy` و `report-build-status` همگی موفق بودند. GitHub deployment شمارهٔ `8333262071` برای همان SHA (`91ad44750964ed1e70645b9b0dd3fa49a3a70787`) به `https://rayavc099.github.io/newgameljfkvbkjdfbnldfk/` با `state=success` رسید. Pages API وضعیت `built`، منبع شاخهٔ کاری `/docs`، `public=true` و HTTPS اجباری را گزارش کرد.

پس از ثبت این نتیجه‌ها، commit گزارش‌محور `83880dbcde37ffc9d4baf80104ed8cb5bc41b3df` نیز در PR دوباره اعتبارسنجی و deploy شد: PR Check شمارهٔ `47706780122` برای `Rebuild and verify docs/` موفق بود؛ run انتشار `47706776113` با jobهای `build`، `deploy` و `report-build-status` همگی موفق پایان یافت. deployment شمارهٔ `8333280704` برای همین SHA به URL Pages با `state=success` رسید و Pages API دوباره `built`، منبع شاخهٔ کاری `/docs`، `public=true` و HTTPS اجباری را تأیید کرد. این commit فقط گزارش‌های پژوهش را تغییر داد؛ build و artifact زیر `docs/` تغییر نکردند. PR شمارهٔ ۱ باز ماند. هشدار deprecation مربوط به Node.js 20 در actionها annotation غیرمسدودکننده بود و runها را ناموفق نکرد.

## مرز اطمینان

محدودیت outbound این sandbox میزبان `github.io` را در allowlist ندارد؛ بنابراین URL عمومی Pages مستقیماً از این نشست fetch یا با Chromium باز نشد. آزمون path روی خود artifact نهایی و در prefix متناظر انجام شد و GitHub Pages API/latest deployment، public بودن، HTTPS و موفقیت انتشار را تأیید کردند. این شواهد نشان می‌دهند تنظیم base و فایل‌های لازم برای subpath درست‌اند، اما جای smoke نهایی از شبکهٔ عمومی/دستگاه کاربر را نمی‌گیرند. همچنین job مربوط به GitHub Pages، build/deploy artifact را می‌سنجد؛ آزمون تعاملی Puppeteer در workflow نیست.

نتیجه و روش محلی در ردیف‌های `[M15–M16]` فایل `SOURCES.md` ثبت شده‌اند. هیچ تغییر path در برنامه لازم نشد؛ build فعلی از `base: './'` استفاده می‌کند.

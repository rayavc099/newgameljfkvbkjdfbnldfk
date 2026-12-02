# ابزارها و فناوری SlotBrawl — وضعیت مخزن و گزینه‌های آینده

### بازبینی: ۲۰۲۶-۱۲-۰۱

> **مرزبندی:** «موجود» یعنی در همین repo قابل‌ردیابی است؛ «هدف محصول» از brief می‌آید؛ هر ابزار دیگری در این فایل فقط گزینهٔ ارزیابی است، نه انتخاب یا وابستگی پروژه.
>
> نسخه‌های دقیق فعلیِ وب از `package-lock.json` خوانده شده‌اند: Three.js `0.187.0` و Vite `8.4.0`، با JavaScript معمولی. نسخه/ستاره، قیمت، مجوز، پشتیبانی پلتفرم، امنیت و رتبه‌بندی ابزارهای دیگر در این بازبینی راستی‌آزمایی نشده‌اند؛ برای آن‌ها `TBD` است تا هنگام انتخاب از منبع رسمی بررسی شوند. این فایل تضمین عملکرد، هزینه یا پذیرش فروشگاه نمی‌دهد. سرور PvP و Android package ساخته نشده‌اند؛ APK/AAB بدون تأیید صریح ساخته نمی‌شود.

---

## ۱) آنچه واقعاً در repo هست

| حوزه | وضعیت قابل‌بررسی | مرز تفسیر |
|---|---|---|
| Runtime | Three.js `0.187.0` + Vite `8.4.0` + JavaScript؛ نسخه‌ها در `package-lock.json` | وضعیت checkout فعلی است، نه انتخاب فنی تغییرناپذیر برای محصول نهایی |
| رابط | HTML/CSS در `index.html` و منطق رابط/بازی در `src/main.js` | React، Tailwind و React Three Fiber در manifest فعلی نیستند |
| مدل‌ها | `GLTFLoader` و ابزارهای Three.js؛ فایل‌های دارایی در `public/models` | پوشه‌های دارایی license file دارند؛ این بررسی جای audit حقوقی/مالکیت فکری هر asset را نمی‌گیرد |
| state و resolve | state دست‌نویس محلی در `src/main.js`؛ فازهای plan/resolve و بات محلی | XState، boardgame.io، سرور و replay authority نصب/پیاده‌سازی نشده‌اند |
| RNG | بازی prototype از `Math.random()` استفاده می‌کند؛ `src/slot.js` برای ابزار شبیه‌سازی RNG قابل seed دارد | seed ثابت `4242` فقط برای بازتولید `tools/slotsim.mjs` است؛ provably-fair یا RNG امن سرور وجود ندارد |
| شبیه‌سازی | `node tools/slotsim.mjs`؛ grid/lineها را نمونه می‌گیرد | پاداش کامل، RISK، duel win-rate، queue یا self-play را مدل نمی‌کند؛ `tools/duelsim` وجود ندارد |
| Build | `npm run build` با Vite در `docs/` خروجی می‌سازد و `tools/validate-build.js` را اجرا می‌کند | build guard فونت/مجوز و URLهای asset را بررسی می‌کند؛ `npm run test`، browser runner و تست خودکار منطق بازی هنوز تعریف نشده‌اند |
| آنلاین/موبایل/پایش | backend، account، matchmaking، telemetry و Capacitor project در repo نیستند | هیچ ادعایی دربارهٔ production، Android performance یا retention مجاز نیست |

دارایی‌های مدل فعلی از مجموعه‌های KayKit در license file مخزن نام‌گذاری شده‌اند. برای asset جدید، نسخه و شرایط همان فایل/بسته را جدا ثبت کن؛ مجوز یک مجموعه به assetهای دیگر تعمیم داده نمی‌شود.

---

## ۲) خواستهٔ محصول در برابر تصمیم فنی

| نیاز محصول از brief | آنچه هنوز تصمیم/پیاده‌سازی نشده |
|---|---|
| دوئل آنلاین 1v1 با برنامه‌ریزی هم‌زمان و پنهان، سپس resolve | پروتکل، مدل اتاق، مرجع state، reconnect، timeout و ترتیب eventها `TBD` |
| Level matchmaking و bot fallback شفاف | مدل rating، queue policy، جمعیت region، زمان fallback و برچسب bot `TBD`؛ matchmaking واقعی وجود ندارد |
| Android | وب prototype موجود است؛ PWA، Capacitor/TWA یا موتور native هنوز انتخاب نشده و build/device test انجام نشده |
| شانس قابل‌حسابرسی | generator فعلی محلی است؛ ruleset/versioning، server RNG، commitment/reveal و threat model نیازمند طراحی و تست امنیتی‌اند |
| اجرای خوانا و قابل‌بازتولید | resolver فعلی به چرخهٔ render وابسته است؛ جداسازی simulation tick، replay و invariantها پیش از online باید ارزیابی شوند |

«نوبتی» در این brief یعنی فازهای راندی با تصمیم‌گیری هم‌زمان/پنهان؛ از آن به‌تنهایی نرخ sync یا انتخاب framework نتیجه نمی‌شود.

---

## ۳) فهرست کوتاه گزینه‌ها — انتخاب نشده‌اند

تمام موارد زیر **نامزد** هستند. در این فایل هیچ‌کدام را به‌عنوان بهترین/ارزان‌ترین/سریع‌ترین برای محصول رتبه‌بندی نمی‌کنیم.

### Runtime و رندر
- **Three.js + Vite** — stack فعلی prototype وب.
- **Babylon.js، PlayCanvas** — گزینه‌های دیگر برای وب؛ نیاز به vertical slice و مقایسه روی device واقعی.
- **Godot، Unity، Cocos، Defold** — گزینه‌های موتور/بسته‌بندی دیگر؛ مهاجرت فقط پس از اثبات نیاز و برآورد هزینه.
- **Phaser / PixiJS** — فقط اگر محدودیت/بازطراحی دوبعدی توجیه شود.

### منطق، state و RNG
- state دست‌نویس فعلی در برابر **XState** یا framework نوبتی مانند **boardgame.io**؛ انتخاب بر اساس replay، آزمون‌پذیری و سازگاری با ruleset، نه شمار ستاره‌ها.
- **pure-rand** یا **seedrandom** فقط نامزد RNG قابل‌بازتولیدند؛ کتابخانه به‌تنهایی عدالت، امنیت یا provably-fair بودن را تضمین نمی‌کند.
- منطق resolve باید pure/deterministic و جدا از rendering شود؛ این نیاز مهندسی است، نه توصیه به package مشخص.

### مدل، انیمیشن و دارایی
- **Blender، Blockbench** و ابزارهای rig/animation مانند **Rigify، Mixamo، AccuRig، Cascadeur** نامزد pipeline هستند؛ نصب، سازگاری فایل، مجوز asset و هزینهٔ سرویس باید هنگام انتخاب بررسی شود.
- **KayKit، Kenney، Quaternius، Poly Haven، Synty** و بازارهای دارایی فقط منابع احتمالی‌اند؛ مجوز هر pack، نسخه و شروط تجاری مستقل بررسی شود.
- ابزارهای فشرده‌سازی/پردازش مانند **glTF-Transform، Draco، Meshopt، KTX2** را فقط پس از profile و تست خروجی انتخاب کن؛ کاهش حجم/کیفیت از پیش تضمین‌شده نیست.
- سرویس‌های مولد مدل با AI (از جمله Meshy/Tripo و مدل‌های self-hosted) نیازمند بررسی مجوز مدل، خروجی، privacy و هزینه‌اند؛ هیچ‌کدام در pipeline فعلی استفاده نشده‌اند.

### شبکه، backend و account
- **Colyseus، Nakama، Socket.IO، `ws`** گزینه‌های بررسی برای session/room/network هستند؛ انتخاب نیازمند prototype کوچک، بررسی deployment/operations، replay و server-authority است.
- **Supabase، Firebase، Appwrite، PocketBase** نامزدهای backend/account/storage هستند؛ نیازهای داده، منطقهٔ میزبانی، privacy، هزینه و امنیت باید با نیاز واقعی مقایسه شوند.
- استفادهٔ هم‌زمان از چند سرویس (مثلاً room server + account backend) تصمیم پیش‌فرض نیست؛ پیچیدگی و مرز اعتماد باید روشن شود.

### UI، صدا و Android
- UI فعلی HTML/CSS است. **React، Tailwind، Framer Motion، Rive، Lottie** گزینه‌اند، نه وابستگی فعلی.
- صدا در prototype از دارایی‌های محلی/کد فعلی پخش می‌شود؛ **Howler، Tone.js، FMOD/Wwise** فقط گزینه‌های آینده‌اند.
- **PWA، Capacitor، Bubblewrap/TWA، Android Studio** مسیرهای قابل‌بررسی برای Android هستند؛ package، signing، permission، store policy و device compatibility هنوز تعیین/تست نشده‌اند.

### تست، profile و telemetry
- موجود: `node tools/slotsim.mjs` برای audit محدود grid/line.
- نامزد: **Vitest/Node test runner** برای منطق قطعی، **Playwright** برای browser smoke/regression، و profile روی دستگاه Android واقعی پس از تأیید scope.
- **Sentry، PostHog، GameAnalytics، Firebase Crashlytics** فقط گزینه‌های telemetry/crash هستند؛ SDK در پروژه نصب نیست. رویدادها، رضایت/حریم خصوصی، نگه‌داری داده و retention KPI باید قبل از جمع‌آوری طراحی شوند.

---

## ۴) معیارهای پذیرش پیش از انتخاب ابزار

1. **منبع رسمی:** release فعلی، compatibility، license، price/usage limits و maintenance را در صفحهٔ رسمی ثبت کن؛ اطلاعات قدیمی GitHub stars معیار انتخاب نیست.
2. **نمونهٔ قابل‌آزمایش:** برای runtime، Android و networking یک vertical slice بساز و روی دستگاه/شبکهٔ هدف profile بگیر؛ عدد FPS، حجم یا latency قبل از اندازه‌گیری `TBD` است.
3. **قابلیت تست:** ruleset باید با seed/replay قابل‌بازتولید باشد؛ resolver نباید از FPS یا انیمیشن نتیجه بگیرد.
4. **امنیت و عدالت:** سرور باید ورودی‌ها و state را اعتبارسنجی کند؛ commitment/reveal تنها بخشی از threat model است و به‌تنهایی تقلب را ناممکن نمی‌کند.
5. **هزینه و privacy:** هزینهٔ میزبانی، analytics، خرید، منطقهٔ داده و الزامات بازارهای هدف را جدا بررسی کن؛ این فایل advice حقوقی یا تضمین Store نیست.

## ۵) تصمیم نهایی

- **قطعی در repo:** ادامهٔ prototype فعلی با Three.js/Vite/JavaScript تا وقتی شواهد فنی نیاز به تغییر نشان دهد.
- **باز:** معماری online، engine نهایی، Android wrapper/native path، analytics، toolchain هنر و هزینهٔ سرویس‌ها.
- ادامهٔ audit پژوهش/وب prototype به انتخاب framework یا ساخت APK/AAB وابسته نیست؛ پیش از اجرای این کارهای جدید scope و تأیید لازم جدا گرفته شود.

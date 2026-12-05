# ۱۳. شواهد و QA فهرست قهرمانان

> بازبینی: ۲۰۲۶-۱۲-۰۱ · بخش: انتخاب قهرمان/فهرست شخصیت‌ها · وضعیت: بهبود بصری، مسیر صفحه‌کلید dialog و snapshot درخت دسترس‌پذیری Chromium آزموده شد؛ screen reader، playtest و device-test انجام نشده است.

## مراجع و مقایسه

- `[S226]` صفحهٔ Interface In Game یک تصویر را با برچسب «Hero Selection» فهرست و به فایل تصویر پیوند می‌دهد. خود تصویر در این نوبت مستقیماً pixel-audit نشد؛ بنابراین از آن هندسه یا ترکیب‌بندی نتیجه نگرفتیم و آن را فقط برای بازبینی آتی ثبت کردیم.
- `[S227]` تصویرهای «Old/New Brawlers» از یک نتیجهٔ تصویری عمومی برای فهرست Brawl Stars. خود تصویر را برای خوانایی پرتره‌های متمایز و اسکن‌پذیری شبکه دیدیم؛ واکشی متن پست Reddit با 403 رد شد، بنابراین این ردیف فقط شاهد تصویری محدود است، نه شرح تأییدشدهٔ محصول یا مجوز استفاده.
- Baseline محلیِ پیش از تغییر، [تصویر ۱۴۴۰×۹۰۰](screenshots/hero-roster-before.png)، بازبینی شد. قاب اصلی و ترتیب دو پنل، جزئیات منتخب، آمار، فیلتر نقش، جست‌وجو و اقدام تأیید از قبل حاضر بودند. فاصلهٔ دیداریِ روشن، تکرار همان صورت گرد/تاج برای Blaze، Volt و Bruno بود؛ در نتیجه، تعویض layout یا قابلیت‌ها لازم نبود.

| مرجع/وضع فعلی | مشاهدهٔ مرتبط | تصمیم برای SlotBrawl |
|---|---|---|
| فهرست Brawl Stars `[S227]` | portraitهای متفاوت و قابل‌تشخیص داخل tileهای کوچک به اسکن سریع کمک می‌کنند؛ تراکم و برند آبی/سبز آن مختص همان بازی است. | فقط اصل «تمایز پرتره در اندازهٔ کوچک» را نگه دار؛ رنگ، قاب، آرایش tile یا نشان‌های آن را کپی نکن. |
| صفحهٔ آرشیو Marvel Rivals `[S226]` | صفحه screenshot انتخاب قهرمان را فهرست می‌کند، اما تصویر در این نوبت pixel-audit نشد. | فقط به‌عنوان منبع پیگیری ثبت شد؛ مبنای تصمیم چیدمان یا رنگ نیست. |
| baseline خود بازی | فهرست سه‌ستونه، انتخاب/پیش‌نمایش، نشان قهرمان فعال، چهار آمار پایه، فیلتر نقش و جست‌وجو موجود بودند؛ در QA قبلی ۱۴۴۰×۹۰۰ overflow دیده نشد. | مکانیک‌ها و تعامل‌های موجود حفظ شوند؛ فقط کیفیت هویت بصری و defaultهای cosmetic بهتر شوند. |

## تغییرهای طراحی

- تابع portrait همچنان SVG اصلی و مستقل از فونت emoji می‌سازد، اما اکنون silhouette، فرم مو، ابرو/چهره و نشان زره برای Blaze، Volt و Bruno فرق دارد و با رنگ بدن/مو و accessory ذخیره‌شده ترکیب می‌شود.
- cosmetic پیش‌فرضِ نصب تازه میان شخصیت‌ها فرق دارد: تاج برای Blaze، سربندِ accentدار برای Volt و بدون accessory برای Bruno. merge دادهٔ ذخیره‌شده دست‌نخورده است؛ انتخاب‌های قبلی بازیکن برای `body`، `hair` و `acc` بر default تازه اولویت دارند. منطق نبرد، آمار یا انتخاب قهرمان تغییر نکرده است.
- هیچ screenshot یا asset بیرونی وارد بازی نشده است. SVGها در `src/main.js` تولید می‌شوند؛ نتایج جست‌وجو فقط شاهد پژوهش‌اند و مجوزشان بررسی نشده است.

## QA محلی

- `[M5]` هدلس Chromium `158.0.8127.0` روی Vite dev server محلی، viewport `1440×900`: shell برابر `1240×772`، سه کارت `220×279` و سند برابر viewport بود. screenshot نهایی در `screenshots/hero-roster-desktop.png` ثبت شد.
- `[M6]` viewport `390×844`: سند `390×844` و بدون overflow افقی بود؛ لایهٔ screen عموداً scroll می‌شود تا شبکهٔ کارت‌ها کامل دیده شود. بیشینهٔ scroll اندازه‌گیری‌شده `159px` و کارت‌ها `106px` عرض داشتند؛ screenshot پس از scroll در `screenshots/hero-roster-mobile-grid.png` ثبت شد.
- `[M7]` viewport افقی `844×390`: سند و screen هر دو برابر viewport ماندند، shell `832×306` و سه کارت `149×120` بودند؛ overflow افقی/عمودی سند دیده نشد.
- تعامل‌ها: preview روی Volt نام پنل را عوض کرد؛ فیلتر Defense فقط Bruno را نشان داد؛ جست‌وجوی `volt` فقط Volt را برگرداند؛ تأیید انتخاب، Volt را در `localStorage` ذخیره کرد. در بارگذاری مجدد با save قدیمیِ دارای body/hair/accessory سفارشی، مقادیر حفظ شدند و SVG همان رنگ‌ها و تاج را نشان داد. خطای `console`، `pageerror` یا درخواست ناموفق ثبت نشد.
- `[M13]` QA صفحه‌کلید و Chrome Accessibility tree با Puppeteer Core `24.43.1`، `@sparticuz/chromium` `158.0.0` / Headless Chromium `158.0.8127.0` / SwiftShader، Vite `8.4.1` (`5183`) و viewport `1280×720` انجام شد. از شروع سند، Tab به `navStore`، `lobbyAudioBtn` و `navHeroes` رسید؛ Enter، dialog را باز کرد و focus را به «بازگشت به لابی» برد. dialog در AX tree نام «فهرست قهرمان‌ها»، `role=dialog`, `aria-modal=true` و heading reference داشت؛ هنگام بازبودن، لابی inert و `aria-expanded=true` بود. Shift+Tab از اولین کنترل به آخرین کارت Bruno و Tab از آخرین کارت به دکمهٔ برگشت wrap شد. با Tab به Volt و Enter، preview و `aria-pressed=true` فعال شدند ولی ذخیره هنوز Blaze ماند؛ Shift+Tab به تأیید و Enter، Volt را ذخیره کرد، dialog را بست و focus را به `navHeroes` برگرداند. پس از preview کردن Bruno، Escape بدون ذخیره، Volt را حفظ کرد و همان focus را بازگرداند. AX tree پیش از اصلاح، دادهٔ path/`fill=` SVG پرتره را وارد نام قابل‌دسترس کارت‌ها می‌کرد؛ پرتره در کارت تزئینی است، پس `.heroCardPortrait` به `aria-hidden=true` تغییر یافت. در snapshot تکراری، نام‌ها پاک و معنادار بودند: «مهاجم فعال Blaze دمیج بالا ۱۵۵ ۲۷»، «پیشتاز Volt سرعت و شوک ۱۲۵ ۱۹» و «نگهبان Bruno جان بالا ۲۳۵ ۱۷». پس از build، smoke keyboard/AX در Vite preview از خروجی `docs` (`5193`) نیز تکرار شد؛ bundle `index-BUnWTTzD.js` بار شد، نام‌ها تمیز ماندند، wrap و preview/Escape کار کرد و خطای `console`, `pageerror` یا `requestfailed` نداشتیم. screenshot Volt preview و focus: [hero-roster-keyboard-dialog.png](screenshots/hero-roster-keyboard-dialog.png).
- نتیجه‌ها به هدلس و همان build کاری محدودند؛ Chrome AX tree یک snapshot مرورگر است، نه آزمون screen reader. صفحه‌کلید/دستگاه فیزیکی، screen reader، آزمون با بازیکن و ارزیابی مجوز منابع بیرونی انجام نشده‌اند.

جزئیات ثبت منابع در `SOURCES.md` و نمایه در `README.md` است؛ روش و محدودیت شواهد محلی در ردیف‌های `[M5–M7][M13]` همان فایل آمده است.

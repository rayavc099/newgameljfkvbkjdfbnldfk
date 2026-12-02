# ۰۸ — هنر، نور، دوربین و صدا

> **وضعیت:** جهت هنری/صوتی پیشنهادی است، نه نتیجهٔ پژوهش کاربر. مقادیر رنگ، نور، دوربین، poly/draw-call budget، LUFS، تعداد channel و زمان‌بندی موسیقی در نسخهٔ قبلی اندازه‌گیری نشده‌اند و `TBD` هستند. حقوق دارایی‌ها نیز باید بر اساس فایل و منبع واقعی بررسی شود.

---

## ۱. آنچه prototype دارد

- رندر Three.js با ظاهر toon و outline؛ prototype فعلی landscape-oriented است و در portrait پیام چرخاندن دستگاه نشان می‌دهد.
- مدل‌های GLB و UI در `public/` هستند؛ فایل‌های license در پوشه‌های دارایی را بخوان، اما تعمیم مجوز یک pack به دارایی دیگر مجاز نیست.
- `src/main.js` از SFX محلی استفاده می‌کند؛ map فعلی ۹ فایل یکتای نمونه را صدا می‌زند و در `public/sfx/` فایل‌های بیشتری وجود دارد. موسیقی پس‌زمینه/loop در منطق فعلی تعریف نشده است.
- `src/main.js` خانوادهٔ `Vazirmatn Variable` را از `@fontsource-variable/vazirmatn@5.3.0` محلی import می‌کند؛ فایل‌های WOFF2 در build به `docs/assets/` می‌روند و مجوز SIL OFL در `public/fonts/LICENSE.txt` حفظ شده است. لینک‌های Google Fonts حذف شده‌اند. پس از خطای تاریخی CDN با `ERR_CONNECTION_CLOSED`، headless subpath smoke، family محاسبه‌شده و بارگیری هر سه subset را با status 200 تأیید کرد و هیچ درخواست HTTP(S) به میزبان بیرونی مشاهده نشد [M1]. M1 فقط load/style را سنجید؛ spot-check دیداری جداگانهٔ Home/plan نشان داد متن فارسی/لاتین در capture هدلس خواناست، اما چند emoji/icon به صورت مربعِ glyph ناموجود ظاهر شدند [M4]. علت fallback مشخص نیست و این مشاهده را به خود فونت نسبت نمی‌دهیم؛ ماتریس واقعی مرورگر/دستگاه و اجرای کامل روی device آفلاین هنوز آزموده نشده است.
- متریال، palette یا جلوهٔ فعلی را نباید به‌عنوان انتخاب نهایی برند تلقی کرد.

## ۲. پیشنهادهای هنری برای prototype بعدی

| مؤلفه | فرضیه/گزینه | معیار تصمیم |
|---|---|---|
| سبک | low-poly کارتونی و silhouette ساده، هماهنگ با brief | آزمون خوانایی در اندازهٔ موبایل و تمایز unitها |
| palette | palette قدیمی بنفش/طلایی/فیروزه‌ای/تیمی فقط moodboard است؛ رنگ نهایی `TBD` | contrast، color-vision accessibility و consistency در UI/arena |
| نور و outline | toon shading و outline می‌تواند عمق/خوانایی را تقویت کند | مقایسه روی دستگاه واقعی، کیفیت/هزینهٔ GPU و Reduced Motion |
| دوربین و orientation | prototype فعلی افقی است؛ portrait یا landscape محصول باز است | usability test و device matrix؛ ابعاد/زاویه/FOV `TBD` |
| assets | KayKit/سایر packها یا ساخت اختصاصی | audit مجوز فایل، یکپارچگی بصری، حجم و عملکرد |

قانون قدیمی «هیچ assetی از سبک دیگری نباشد» نیاز محصول نیست؛ هر asset جدید باید از نظر ترکیب بصری و license بررسی شود، و در صورت ناهماهنگی می‌توان آن را جایگزین/هماهنگ کرد.

## ۳. بودجهٔ performance — `TBD`

تعداد مثلث، draw calls، resolution بافت، تعداد ذرات، حجم download و حافظه را قبل از build و profile دستگاه هدف عددگذاری نکن. مقادیر قدیمی ۱۸۰٬۰۰۰ مثلث، ۱۲۰ draw call، بافت ۲۰۴۸، ۱۲۰ particle و بودجه‌های فشرده‌سازی هدف تأییدشده نیستند. بعد از تعیین دستگاه‌های مرجع، GPU/CPU/frame-time/memory و کیفیت بصری را هم‌زمان اندازه‌گیری کن.

## ۴. صدا — فرضیه و وضعیت باز

- رویدادهای فعلی SFX (spin/place/hit/impact/coin/win/lose/click/spell) در کد به فایل‌های محلی وصل‌اند؛ میزان بلندی و تعداد overlapها از قبل mix/master نشده است.
- موسیقی منو/نبرد، crossfade، نرخ نمونه‌برداری، normalization، تعداد channel، mute persistence و volume controls برای محصول نهایی `TBD` هستند.
- نسخهٔ قدیمی «بدون صدا = حس مرده»، loop ۹۰ثانیه‌ای و اعداد LUFS/کانال را به‌عنوان معیار یا واقعیت استفاده نکن؛ این‌ها فرضیه‌های طراحی‌اند.
- فایل صوتی جدید را با attribution/license و هزینهٔ موردنیاز ثبت کن؛ نام «CC0» را فقط از license منبع همان فایل بگیر.

## ۵. آزمون‌ها و ریسک‌ها

| پرسش/ریسک | روش بررسی |
|---|---|
| آیا واحد/پاداش در صحنهٔ شلوغ خوانا می‌ماند؟ | مشاهدهٔ کاربر در viewport موبایل؛ وظیفه و معیار عبور `TBD` |
| آیا palette برای همه قابل‌تفکیک است؟ | contrast/color-vision checks؛ رنگ تنها carrier اطلاعات نباشد |
| آیا outline/VFX روی گوشی کند frame-time می‌سازد؟ | profile روی دستگاه‌های منتخب؛ thresholds بعداً تعریف شوند |
| آیا asset قابل انتشار/ویرایش است؟ | license file و provenance همان مدل/صدا را ثبت و بازبینی کن |
| آیا VFX صدا/Reduced Motion را می‌پوشاند؟ | volume/mute/Reduced Motion usability test |

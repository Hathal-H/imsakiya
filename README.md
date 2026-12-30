# مواقيت الصلاة

تطبيق ويب (PWA) عربي لمواقيت الصلاة وإمساكية رمضان: عدّاد للإمساك والإفطار، مواقيت اليوم، وجدول كامل لأي شهر هجري لحوالي 71 ألف مدينة وبلدة بالعالم. يشتغل بدون إنترنت بعد أول فتح.

## التشغيل

ما يحتاج تثبيت ولا خطوة بناء:

```bash
python3 -m http.server 8000
```

بعدها افتح <http://localhost:8000>.

## الملفات

- `index.html`: التطبيق كامل (الواجهة، المدن، الحسابات، قسم الصلوات، المتتبع والختمة).
- `sw.js`: التخزين للعمل بدون إنترنت. غيّر `V` إذا تغيرت قائمة الملفات.
- `manifest.webmanifest` والأيقونات: للإضافة إلى الشاشة الرئيسية.
- `cities.txt`: المدن وتوقيتها، من [GeoNames](https://www.geonames.org) برخصة CC BY 4.0. ينبني بـ`native/build-cities.py`.
- `quran.js`: قارئ المصحف والمكتبة الصوتية.
- `quran/quran-uthmani.txt`: نص المصحف من [مشروع تنزيل](https://tanzil.net) (Uthmani 1.1)، حرفياً بدون أي تعديل وبإشعار حقوقه. ممنوع تعديله.
- `quran/meta.json`: السور والصفحات والأجزاء وأسماء القراء، ينبني بـ`native/build-quran.py`.
- `quran/harraz.json`: بداية كل آية بتسجيلات هشام الهراز (ورش)، من [MP3Quran](https://mp3quran.net) ومحوّلة لترقيم حفص بمكتبة [quran-meta](https://github.com/quran-center/quran-meta). ينبني بـ`native/build-timings.mjs`.
- `dhikr.js` و`dhikr.json`: الأذكار والأدعية من كتابي حصن المسلم ومجموع الأذكار للشيخ سعيد بن علي بن وهف القحطاني، عن [HisnElMuslim](https://github.com/asellam/HisnElMuslim) (© 2021 Abdellah SELLAM) و[duaa-of-magmu-azkar-book](https://github.com/AhmedElTabarani/duaa-of-magmu-azkar-book) (© 2026 أحمد الطبراني)، رخصة MIT (`dhikr.LICENSE.txt`). ينبني بـ`native/build-dhikr.py`.
- `fonts/`: خطوط Readex Pro وReem Kufi وAmiri Quran برخصة SIL OFL 1.1.
- `native/`: تطبيق الأندرويد (Capacitor) مع التنبيهات.
- `adhan.umd.min.js`: مكتبة [adhan](https://github.com/batoulapps/adhan-js) 4.4.6 لحساب المواقيت، رخصة MIT (`adhan.LICENSE.txt`).

أوقات بغداد مضبوطة على المواقيت الرسمية المنشورة بموقع [ديوان الوقف السني](https://dws.gov.iq/): زاوية ١٨° للفجر و١٧° للعشاء، ويه فرق ثابت بالدقايق (الشروق −١، الظهر +٥، العصر +٣، المغرب +٣). بعيّنة ٩٤ يوم على طول ٢٠٢٦ كان أكبر فرق دقيقة وحدة.

## تطبيق الأندرويد

يحتاج Node 24 وJDK 21 وAndroid SDK:

```bash
cd native && npm install && npm run apk
```

الملف يطلع في `native/android/app/build/outputs/apk/debug/`. مفتاح `test.keystore` للتجربة فقط، ونسخة المتجر تحتاج مفتاح جديد خاص ما ينرفع هنا.

## الصوت

- التلاوات تنبث من [AlQuran Cloud](https://alquran.cloud) و[MP3Quran](https://mp3quran.net) (هشام الهراز) وما تنحفظ بالتطبيق. حقوقها لأصحابها، والاستخدام شخصي وتعليمي. إذا صار التطبيق تجاري لازم إذن من القراء.

## البيانات

سجل العبادات والختمة ينحفظ بالمتصفح فقط (`localStorage`، المفتاح `imsakiya-log`) وما يُرسل لأي مكان. النسخة الاحتياطية من الإعدادات.

## ملاحظة

المواقيت محسوبة فلكياً وقد تختلف دقائق عن الجهة الرسمية في بلدك. بداية رمضان متوقعة حسب تقويم أم القرى وتثبت بإعلان الهلال.

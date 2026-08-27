# خطة: تفعيل تطبيق Android باستخدام الموبايل فقط

## الهدف
إنهاء إعداد تطبيق Android + الإشعارات التسويقية بدون حاسوب، باستخدام الموبايل فقط في أكبر قدر ممكن.

## ملاحظة مهمة أولًا
- **بناء ملف APK** لا يمكن إتمامه على الموبايل مباشرةً (يحتاج Android Studio أو خدمة بناء سحابية).
- **الحل**: نستخدم **GitHub Actions** لبناء الـ APK تلقائيًا في السحابة، وتنزيله على الموبايل.
- بعض الخطوات تحتاج متصفح إنترنت فقط (مثل Firebase و GitHub)، وده ممكن من الموبايل.

## الخطوات

### 1. إنشاء مشروع Firebase من الموبايل
- فتح `console.firebase.google.com` في متصفح الموبايل.
- تسجيل الدخول بحساب Google.
- إنشاء مشروع جديد.
- إضافة تطبيق Android بـ Package name: `com.elmahgoub.dairy`.
- تحميل ملف `google-services.json` على الموبايل.

### 2. إرسال ملف google-services.json
- إرسال الملف المحمّل لي في المحادثة (أو رفعه مؤقتًا).
- أضعه في المسار الصحيح داخل المشروع: `android/app/google-services.json`.

### 3. إنشاء Service Account لإرسال الإشعارات
- داخل Firebase Console: Project settings > Service accounts.
- الضغط على "Generate new private key".
- تحميل ملف JSON للمفتاح الخاص.
- إرسال محتوى الملف لي لإضافته كـ Secret باسم `FIREBASE_SERVICE_ACCOUNT_JSON`.

> ملاحظة أمان: الملف ده حساس، لكنه مطلوب عشان السيرفر يرسل الإشعارات. لن يُعرض في الكود علنًا.

### 4. تشغيل GitHub Actions لبناء APK
- Workflow جاهز في `.github/workflows/android-apk.yml`.
- يتم تشغيله يدويًا من تبويب Actions في GitHub (ممكن من متصفح الموبايل).
- أو يُشغّل تلقائيًا عند عمل tag مثل `v1.0.0`.
- المطلوب إضافته في Secrets على GitHub:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `GOOGLE_SERVICES_JSON_BASE64` (ناتج `base64` من ملف google-services.json)
  - `FIREBASE_SERVICE_ACCOUNT_JSON`
  - (اختياري) `KEYSTORE_BASE64` وكلمة المرور للتوقيع.

### 5. تنزيل APK على الموبايل وتثبيته
- بعد نجاح الـ workflow، يظهر ملف APK في قسم Artifacts أو Release.
- تحميل الملف على الموبايل.
- تثبيته (قد يحتاج السماح بتثبيت التطبيقات من مصادر غير معروفة).

### 6. اختبار الإشعارات
- فتح التطبيق على الموبايل والسماح بالإشعارات.
- التأكد من تسجيل الجهاز تلقائيًا في جدول `push_tokens`.
- إرسال إشعار تجريبي من `/admin/notifications`.

## المخرجات المتوقعة
- تطبيق Android يعمل على الموبايل.
- إشعارات تسويقية تصل لكل الأجهزة المثبت عليها التطبيق.
- لوحة تحكم `/admin/notifications` لإرسال الإشعارات.

## الأسئلة قبل البدء
1. هل لديك حساب Google جاهز للدخول على Firebase Console من الموبايل؟
2. هل لديك حساب على GitHub مربوط بالمشروع؟
3. هل تفضل إرسال الملفات الحساسة (google-services.json و Service Account) في المحادثة هنا، أم تفضل رفعها بنفسك في Secrets؟

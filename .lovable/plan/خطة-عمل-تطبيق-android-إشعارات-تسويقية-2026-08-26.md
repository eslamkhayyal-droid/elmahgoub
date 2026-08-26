# خطة عمل: تطبيق Android + إشعارات تسويقية

## الهدف
تحويل الموقع الحالي إلى تطبيق Android أصلي (APK) يدعم إرسال إشعارات تسويقية للعملاء الذين ثبّتوه، مع إدارة الإشعارات من لوحة التحكم.

## الخطوات

### 1. تجهيز التطبيق Android باستخدام Capacitor
- إضافة `@capacitor/core` و `@capacitor/android` و `@capacitor/cli` للمشروع.
- تهيئة Capacitor وتوليد مشروع Android داخل مجلد `android/`.
- ضبط ` capacitor.config.ts` باسم التطبيق والأيقونة و start URL.
- بناء APK أولي للتجربة المحلية.

### 2. ربط Firebase Cloud Messaging (FCM)
- إعداد مشروع Firebase جديد (يحتاج حساب Google منفصل).
- تحميل `google-services.json` ووضعه في مجلد `android/app/`.
- تثبيت `@capacitor/push-notifications` وتهيئته في التطبيق.
- عند فتح التطبيق أول مرة، طلب إذن الإشعارات وحفظ FCM token في قاعدة البيانات.

### 3. تعديل قاعدة البيانات
- إنشاء جدول `push_tokens` يحتوي على:
  - `token` (نص فريد)
  - `platform` ('android')
  - `created_at`
  - `last_seen_at`
- تفعيل RLS وإضافة سياسة تسمح للتطبيق بإدراج/تحديث التوكن بدون تسجيل دخول.

### 4. لوحة التحكم: إدارة الإشعارات
- إضافة صفحة جديدة `/admin/notifications`.
- نموذج يحتوي على:
  - عنوان الإشعار
  - نص الإشعار
  - رابط يُفتح عند الضغط (اختياري، مثل رابط منتج أو عرض)
- زر "إرسال للكل" يستدعي server function ترسل الإشعار لكل التوكنات عبر FCM HTTP v1 API.

### 5. إرسال الإشعارات من السيرفر
- إنشاء `sendMarketingNotificationFn` في `src/lib/notifications.functions.ts`.
- استخدام Firebase Admin SDK أو FCM HTTP v1 API داخل handler.
- قراءة `FIREBASE_SERVICE_ACCOUNT_JSON` من secrets.
- إرسال الإشعار لكل التوكنات على دفعات (batch) لتجنب تجاوز حدود FCM.

### 6. اختبار وتجهيز النشر
- اختبار الإشعارات على جهاز Android حقيقي أو محاكي.
- تجهيز signed APK/AAB للرفع على Google Play Console.
- إضافة شاشة "حمل التطبيق" في الموقع مع رابط مباشر للـ APK أو رابط Play Store لاحقًا.

## المخرجات المتوقعة
- تطبيق Android يعرض نفس محتوى الموقع بالكامل.
- القدرة على إرسال إشعارات تسويقية لكل من ثبّت التطبيق.
- لوحة تحكم داخل `/admin/notifications` لكتابة وإرسال الإشعارات.

## ملاحظات
- يحتاج Firebase project و `google-services.json` من حسابك.
- نشر التطبيق على Play Store يحتاج حساب مطور Google (رسوم تسجيل لمرة واحدة).
- يمكن البدء بتوزيع APK مباشر بدون Play Store كمرحلة أولى.

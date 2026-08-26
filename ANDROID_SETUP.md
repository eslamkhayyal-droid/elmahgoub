# إعداد تطبيق Android والإشعارات

تم تجهيز المشروع لتوليد تطبيق Android أصلي باستخدام Capacitor وإرسال الإشعارات عبر Firebase Cloud Messaging (FCM).

## المتطلبات

- Android Studio (أحدث إصدار مستقر)
- JDK 17 أو أحدث
- حساب Firebase

## الخطوات

### 1. إنشاء مشروع Firebase

1. افتح [Firebase Console](https://console.firebase.google.com).
2. أنشئ مشروعًا جديدًا أو اختر مشروعًا موجودًا.
3. أضف تطبيق Android بـ **Package name**: `com.elmahgoub.dairy`.
4. حمّل ملف `google-services.json` الذي يُولّده Firebase.
5. ضع الملف في المسار التالي داخل المشروع:
   ```
   android/app/google-services.json
   ```

> ملاحظة: نموذج جاهز موجود في `android/app/google-services.json.example`.

### 2. إعداد حساب الخدمة (Service Account) لإرسال الإشعارات من السيرفر

1. في Firebase Console، اذهب إلى **Project settings > Service accounts**.
2. اضغط **Generate new private key**.
3. سيتم تحميل ملف JSON. افتحه وانسخ محتواه بالكامل.
4. أضفه كـ Secret في المشروع باسم:
   ```
   FIREBASE_SERVICE_ACCOUNT_JSON
   ```

### 3. بناء التطبيق

بعد إضافة `google-services.json`:

```bash
# مزامنة الموقع مع مشروع Android (توليد index.html ثم cap sync)
bun run cap:sync

# فتح مشروع Android في Android Studio
bun run cap:android
```

> يتطلب بناء APK تثبيت **Android Studio** و **JDK 17+** على جهازك. لا يمكن بناء APK داخل بيئة Lovable.

ثم من Android Studio:

1. اختر **Build > Generate Signed Bundle / APK** لإنشاء ملف APK موقّع.
2. أو استخدم **Run** لتجربة التطبيق على جهاز متصل.

### 4. إرسال إشعارات تجريبية

1. افتح لوحة التحكم: `/admin/notifications`
2. اكتب عنوانًا ونصًّا للإشعار.
3. اضغط **إرسال الإشعار**.
4. على جهاز Android مثبّت عليه التطبيق، يجب أن يصل الإشعار خلال ثوانٍ.

## ملاحظات

- الإشعارات التسويقية تصل لكل الأجهزة المسجّلة، سواء كان المستخدم مسجّل الدخول أم لا.
- قناة الإشعارات في Android تُسمّى `marketing` ووصفها "العروض والإشعارات".
- لا ترفع ملف `google-services.json` أو `FIREBASE_SERVICE_ACCOUNT_JSON` إلى Git؛ كلاهما حساسان.

## بناء APK تلقائيًا عبر GitHub Actions

المشروع فيه workflow جاهز: `.github/workflows/android-apk.yml`

### الأسرار المطلوبة (GitHub → Settings → Secrets and variables → Actions)

| الاسم | مطلوب؟ | الوصف |
|---|---|---|
| `VITE_SUPABASE_URL` | نعم | نفس القيمة الموجودة في ملف `.env` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | نعم | نفس القيمة الموجودة في ملف `.env` |
| `GOOGLE_SERVICES_JSON_BASE64` | للإشعارات | ناتج `base64 -i google-services.json` |
| `KEYSTORE_BASE64` | للنسخة الموقّعة | ناتج `base64 -i release.keystore` |
| `KEYSTORE_PASSWORD` / `KEY_ALIAS` / `KEY_PASSWORD` | للنسخة الموقّعة | بيانات مفتاح التوقيع |

> بدون keystore سيتم بناء **debug APK** (يعمل للتجربة والتوزيع المباشر، لكن لا يصلح لـ Play Store).

### إنشاء مفتاح توقيع (مرة واحدة)

```bash
keytool -genkey -v -keystore release.keystore -alias elmahgoub \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -i release.keystore | pbcopy   # انسخ الناتج إلى KEYSTORE_BASE64
```

### التشغيل

- يدويًا: تبويب **Actions** → *بناء تطبيق Android (APK)* → **Run workflow**.
- أو بعمل tag: `git tag v1.0.0 && git push --tags` — سيُرفق الـ APK تلقائيًا بالـ Release.

بعد انتهاء البناء، حمّل الملف من قسم **Artifacts** في صفحة الـ workflow، وارفعه على المتجر أو وزّعه مباشرة.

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

### 2. ربط Firebase بالمشروع لإرسال الإشعارات

اربط خدمة **Firebase Cloud Messaging** بالمشروع من داخل Lovable (Connectors) باستخدام ملف حساب الخدمة
(Firebase Console → Project settings → Service accounts → Generate new private key).
لا تضع الملف في الكود ولا في المحادثة.

### 3. بناء التطبيق

التطبيق يفتح الموقع المباشر `https://elmahgoubdairy.com` داخل نافذة التطبيق، لذلك أي تعديل يُنشر على الموقع
يظهر في التطبيق فورًا بدون بناء APK جديد. مجلد `mobile-shell/` يحتوي فقط على صفحة التحويل وصفحة «لا يوجد اتصال».

```bash
# مزامنة إعدادات Capacitor مع مشروع Android
bun run cap:sync

# فتح مشروع Android في Android Studio
bun run cap:android
```

> يتطلب بناء APK محليًا **Android Studio** و **JDK 21**. الأسهل: البناء عبر GitHub Actions (بالأسفل).

### 4. إرسال إشعارات تجريبية

1. افتح لوحة التحكم: `/admin/notifications`
2. اكتب عنوانًا ونصًّا للإشعار.
3. اضغط **إرسال الإشعار**.
4. على جهاز Android مثبّت عليه التطبيق، يجب أن يصل الإشعار خلال ثوانٍ.

## ملاحظات

- الإشعارات التسويقية تصل لكل الأجهزة المسجّلة، سواء كان المستخدم مسجّل الدخول أم لا.
- قناة الإشعارات في Android تُسمّى `marketing` ووصفها "العروض والإشعارات".
- لا ترفع ملف `google-services.json` أو ملف حساب الخدمة إلى Git؛ كلاهما حساسان.

## بناء APK تلقائيًا عبر GitHub Actions

المشروع فيه workflow جاهز: `.github/workflows/android-apk.yml`

### الأسرار المطلوبة (GitHub → Settings → Secrets and variables → Actions)

| الاسم | مطلوب؟ | الوصف |
|---|---|---|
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

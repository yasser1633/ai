# تعليمات بناء تطبيق Android (APK) من تطبيق الويب

## المتطلبات الأساسية

1. **Node.js** (الإصدار 16 أو أحدث)
2. **JDK 11** أو أحدث
3. **Android Studio** (للحصول على Android SDK)
4. **متغيرات البيئة** المُعدة بشكل صحيح:
   - `ANDROID_HOME` يشير إلى مجلد Android SDK
   - `JAVA_HOME` يشير إلى مجلد تثبيت JDK

## الخطوات المطلوبة

### 1. التأكد من إعداد Capacitor

تم بالفعل إعداد Capacitor في المشروع. يمكنك التحقق من ملف `capacitor.config.ts`:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yourcompany.customerinvoice',
  appName: 'نظام إدارة العملاء والفواتير',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    buildOptions: {
      keystorePath: './keystore.jks',
      keystorePassword: 'password',
      keystoreAlias: 'key',
      keystoreAliasPassword: 'password',
      releaseType: 'APK'
    }
  }
};

export default config;
```

### 2. إنشاء نسخة الإنتاج من تطبيق الويب

```bash
npm run build
```

### 3. إضافة منصة Android

```bash
npx cap add android
```

### 4. نسخ ملفات الويب إلى مشروع Android

```bash
npx cap copy
```

### 5. فتح المشروع في Android Studio

```bash
npx cap open android
```

### 6. إنشاء APK من Android Studio

1. في Android Studio، اختر "Build" من القائمة
2. اختر "Generate Signed Bundle / APK"
3. اختر "APK" ثم "Next"
4. أنشئ أو استخدم ملف مفتاح موجود
5. أكمل عملية التوقيع

### 7. موقع ملف APK النهائي

بعد البناء، ستجد ملف APK في:
```
android/app/build/outputs/apk/release/app-release.apk
```

## طريقة بديلة باستخدام الأوامر السطرية

يمكنك أيضًا إنشاء APK مباشرة من سطر الأوامر:

```bash
# التأكد من أن جميع الحزم مثبتة
npm install

# إنشاء نسخة الإنتاج
npm run build

# إضافة منصة أندرويد (إذا لم تتم سابقاً)
npx cap add android

# نسخ ملفات الويب
npx cap copy

# إنشاء APK
cd android
./gradlew assembleRelease
```

## ملاحظات مهمة

1. **ملف المفتاح (keystore)**: للإنتاج، يجب إنشاء ملف مفتاح خاص بك وتحديث معلومات التوقيع في `capacitor.config.ts`.

2. **الإصدار**: تأكد من تحديث رقم الإصدار في ملف `android/app/build.gradle` عند إنشاء إصدارات جديدة.

3. **الأذونات**: تأكد من أن جميع الأذونات المطلوبة محددة في ملف `android/app/src/main/AndroidManifest.xml`.

## استكشاف الأخطاء وإصلاحها

### إذا واجهت خطأ "SDK not found":
- تأكد من تثبيت Android Studio
- تأكد من تعيين متغير البيئة `ANDROID_HOME` بشكل صحيح

### إذا واجهت خطأ في التبعيات:
```bash
npx cap update
```

### لتنظيف المشروع وإعادة المحاولة:
```bash
npx cap remove android
npx cap add android
```

## معلومات إضافية

- اسم الحزمة: `com.yourcompany.customerinvoice`
- اسم التطبيق: "نظام إدارة العملاء والفواتير"
- مجلد الويب: `dist`

للحصول على أفضل النتائج، اتبع الخطوات بالترتيب المذكور أعلاه.
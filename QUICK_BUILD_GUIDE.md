# دليل سريع لبناء APK

## الخيار 1: استخدام GitHub Actions (مباشر)
1. انشر الكود على GitHub
2. انتقل إلى تبويب Actions في مستودعك
3. سيتم بناء APK تلقائيًا عند كل push
4. حمل APK من تبويب Artifacts

## الخيار 2: استخدام Netlify (للتطبيقات الهجينة)
- Netlify لا يبني APK مباشرة ولكن يمكنه نشر تطبيق PWA

## الخيار 3: استخدام خدمات بناء APK السحابية
- **Appcircle**: منصة CI/CD للجوال
- **Bitrise**: منصة بناء تطبيقات الجوال
- **Codemagic**: مخصصة لـ Flutter و React Native

## الخيار 4: بناء محلي (الأسرع)
```bash
# الخطوات الأساسية
npm install
npm run build
npx cap add android
npx cap copy
cd android
./gradlew assembleRelease

# سيكون APK في:
# android/app/build/outputs/apk/release/app-release.apk
```

## ملاحظة مهمة
لبناء APK مباشرة تحتاج إلى:
1. حساب على منصة CI/CD مثل GitHub
2. تكوين ملفات بناء (مثل .github/workflows)
3. انتظار عملية البناء (5-15 دقيقة)

لا توجد منصة "انسخ والصق" مباشرة لبناء APK بدون تكامل مع نظام تحكم بالإصدارات.
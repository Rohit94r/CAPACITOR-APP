# 📱 Roomezes Mobile App

> Native Android & iOS app built with Capacitor

## 🎯 Quick Start

### Test the App
```bash
npm run cap:android
```

### Build for Play Store
```bash
npm run build:android:bundle
```

## 📚 Documentation

| File | Purpose |
|------|---------|
| [SETUP_COMPLETE.md](SETUP_COMPLETE.md) | Complete setup summary |
| [FINAL_BUILD_COMMANDS.md](FINAL_BUILD_COMMANDS.md) | Build commands reference |
| [MOBILE_APP_GUIDE.md](MOBILE_APP_GUIDE.md) | Comprehensive guide |
| [BUILD_COMMANDS.md](BUILD_COMMANDS.md) | Quick command reference |
| [APP_ICONS_GUIDE.md](APP_ICONS_GUIDE.md) | Icon setup instructions |
| [IOS_GUIDE.md](IOS_GUIDE.md) | iOS-specific guide |
| [PRE_PRODUCTION_CHECKLIST.md](PRE_PRODUCTION_CHECKLIST.md) | Launch checklist |

## 🚀 Available Commands

```bash
# Development
npm run cap:sync          # Build and sync to native platforms
npm run cap:android       # Open Android Studio
npm run cap:ios           # Open Xcode (macOS only)

# Production
npm run build:android             # Build APK
npm run build:android:bundle      # Build AAB for Play Store
```

## 📦 Tech Stack

- **Framework:** Next.js 13 (Static Export)
- **Mobile:** Capacitor 8
- **Styling:** Tailwind CSS
- **Backend:** Supabase
- **Payments:** Razorpay

## ✨ Features

- ✅ Full-screen native experience
- ✅ Hardware back button support
- ✅ Optimized for mobile performance
- ✅ No horizontal scroll
- ✅ Touch-friendly interactions
- ✅ Production-ready builds
- ✅ Android & iOS support

## 📱 Platform Support

### Android
- Min SDK: 22 (Android 5.1)
- Target SDK: 34 (Android 14)
- Output: AAB/APK

### iOS
- Min iOS: 13.0
- Requires: macOS with Xcode
- Output: IPA

## 🔧 Configuration

- **App ID:** com.roomezes.app
- **App Name:** Roomezes
- **Version:** 1.0.0
- **Build:** 1

## 📖 Getting Started

1. **Read Setup Summary:**
   ```bash
   cat SETUP_COMPLETE.md
   ```

2. **Test the App:**
   ```bash
   npm run cap:android
   ```

3. **Build for Production:**
   ```bash
   npm run build:android:bundle
   ```

4. **Follow Checklist:**
   - See [PRE_PRODUCTION_CHECKLIST.md](PRE_PRODUCTION_CHECKLIST.md)

## 🎨 Customization

### App Icons
See [APP_ICONS_GUIDE.md](APP_ICONS_GUIDE.md) for icon setup.

### Splash Screen
Edit: `android/app/src/main/res/drawable/splash.xml`

### App Name
Edit: `capacitor.config.ts` and `android/app/src/main/res/values/strings.xml`

## 🔐 Signing (Production)

### Generate Keystore
```bash
keytool -genkey -v -keystore roomezes-release.keystore -alias roomezes -keyalg RSA -keysize 2048 -validity 10000
```

See [FINAL_BUILD_COMMANDS.md](FINAL_BUILD_COMMANDS.md) for complete signing setup.

## 📊 Build Outputs

### Android AAB
`android/app/build/outputs/bundle/release/app-release.aab`

### Android APK
`android/app/build/outputs/apk/release/app-release.apk`

### iOS IPA
Generated via Xcode Archive

## 🐛 Troubleshooting

### Build fails
```bash
cd android
.\gradlew clean
.\gradlew build
```

### Sync issues
```bash
npm run build
npx cap sync
```

### iOS issues (macOS)
```bash
cd ios/App
pod install
```

## 📞 Support

For detailed help, see:
- [MOBILE_APP_GUIDE.md](MOBILE_APP_GUIDE.md) - Complete guide
- [Capacitor Docs](https://capacitorjs.com/docs)

## 🎓 Next Steps

1. ✅ Setup complete
2. 🧪 Test on device
3. 🎨 Add custom icons
4. 🔐 Setup signing
5. 📱 Build AAB
6. 🚀 Upload to Play Store

## 📝 License

Same as main Roomezes project.

---

**Ready to build?** Start with: `npm run cap:android`

# Roomezes Mobile App - Capacitor Setup Complete

## ✅ Setup Summary

Your Roomezes web app has been successfully converted to a mobile application using Capacitor.

### Installed Components:
- ✅ Capacitor Core (v8.1.0)
- ✅ Android Platform
- ✅ iOS Platform
- ✅ Status Bar Plugin
- ✅ Splash Screen Plugin
- ✅ App Plugin (Back button handler)

### Configuration:
- **App ID**: com.roomezes.app
- **App Name**: Roomezes
- **Web Directory**: out (Next.js static export)
- **Full Screen**: Enabled
- **Hardware Acceleration**: Enabled
- **Back Button Handler**: Configured

---

## 🚀 Build Commands

### Development

#### Sync and Open Android Studio:
```bash
cd frontend
npm run cap:android
```

#### Sync and Open Xcode:
```bash
cd frontend
npm run cap:ios
```

#### Sync Only (after code changes):
```bash
cd frontend
npm run cap:sync
```

---

## 📦 Production Builds

### Android APK (Debug):
```bash
cd frontend
npm run build
npx cap sync android
cd android
.\gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

### Android APK (Release):
```bash
cd frontend
npm run build:android
```
Output: `android/app/build/outputs/apk/release/app-release.apk`

### Android AAB (Play Store):
```bash
cd frontend
npm run build:android:bundle
```
Output: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 🔐 Signing Android App for Production

### Step 1: Generate Keystore
```bash
keytool -genkey -v -keystore roomezes-release.keystore -alias roomezes -keyalg RSA -keysize 2048 -validity 10000
```

### Step 2: Create `android/keystore.properties`
```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=roomezes
storeFile=../roomezes-release.keystore
```

### Step 3: Update `android/app/build.gradle`
Add before `android` block:
```gradle
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

Add inside `android` block after `defaultConfig`:
```gradle
signingConfigs {
    release {
        keyAlias keystoreProperties['keyAlias']
        keyPassword keystoreProperties['keyPassword']
        storeFile file(keystoreProperties['storeFile'])
        storePassword keystoreProperties['storePassword']
    }
}
```

Update `buildTypes.release`:
```gradle
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        signingConfig signingConfigs.release
    }
}
```

### Step 4: Build Signed AAB
```bash
cd frontend/android
.\gradlew bundleRelease
```

---

## 🍎 iOS Build (macOS Required)

### Prerequisites:
- macOS with Xcode installed
- Apple Developer Account

### Build Steps:
```bash
cd frontend
npm run build
npx cap sync ios
npx cap open ios
```

In Xcode:
1. Select your development team
2. Configure signing & capabilities
3. Product → Archive
4. Distribute App → App Store Connect

---

## 📱 App Icons & Splash Screens

### Android Icons:
Place icons in: `frontend/android/app/src/main/res/`
- `mipmap-mdpi/ic_launcher.png` (48x48)
- `mipmap-hdpi/ic_launcher.png` (72x72)
- `mipmap-xhdpi/ic_launcher.png` (96x96)
- `mipmap-xxhdpi/ic_launcher.png` (144x144)
- `mipmap-xxxhdpi/ic_launcher.png` (192x192)

### iOS Icons:
Place in: `frontend/ios/App/App/Assets.xcassets/AppIcon.appiconset/`
Use Xcode to manage or use a tool like [appicon.co](https://appicon.co)

### Splash Screen:
Already configured at: `frontend/android/app/src/main/res/drawable/splash.xml`

---

## 🔧 Configuration Files

### `capacitor.config.ts`
- Full screen mode enabled
- Android HTTPS scheme
- Splash screen auto-hide (2s)
- Status bar styling

### `next.config.js`
- Static export enabled
- Trailing slash for routing
- Output directory: `out`

### Mobile Optimizations:
- ✅ No horizontal scroll
- ✅ Touch-friendly interactions
- ✅ Hardware back button support
- ✅ Safe area insets
- ✅ Viewport optimized
- ✅ Performance optimized

---

## 🧪 Testing

### Test on Device via USB:
```bash
cd frontend
npm run build
npx cap sync android
npx cap run android
```

### Test on iOS Simulator:
```bash
cd frontend
npm run build
npx cap sync ios
npx cap run ios
```

---

## 📝 Important Notes

1. **API Routes**: Next.js API routes won't work in static export. Ensure your app uses external APIs (Supabase, etc.)

2. **Environment Variables**: Copy `.env.local` values to Capacitor config if needed for native features

3. **Updates**: After any web code changes:
   ```bash
   npm run cap:sync
   ```

4. **Debugging**: Enable WebView debugging in `capacitor.config.ts` during development:
   ```typescript
   android: {
     webContentsDebuggingEnabled: true
   }
   ```

5. **Version Updates**: Update version in:
   - `frontend/android/app/build.gradle` (versionCode & versionName)
   - `frontend/ios/App/App.xcodeproj/project.pbxproj`

---

## 🎯 Next Steps

1. **Add App Icons**: Replace default icons with your branding
2. **Generate Keystore**: For production Android builds
3. **Test on Real Devices**: Use USB debugging
4. **Configure Signing**: For both Android and iOS
5. **Submit to Stores**: Google Play Store & Apple App Store

---

## 📚 Resources

- [Capacitor Docs](https://capacitorjs.com/docs)
- [Android Publishing Guide](https://developer.android.com/studio/publish)
- [iOS Publishing Guide](https://developer.apple.com/app-store/submissions/)

---

## 🐛 Troubleshooting

### Build fails with "out directory not found":
```bash
npm run build
```

### Gradle build fails:
```bash
cd android
.\gradlew clean
.\gradlew build
```

### iOS build issues:
```bash
cd ios/App
pod install
```

---

**Setup completed successfully! Your Roomezes app is ready for mobile deployment.**

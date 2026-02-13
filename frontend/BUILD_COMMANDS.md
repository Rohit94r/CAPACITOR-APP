# Quick Build Commands

## Development
```bash
# Open Android Studio
npm run cap:android

# Open Xcode
npm run cap:ios

# Sync after changes
npm run cap:sync
```

## Production Builds

### Android AAB (Play Store)
```bash
npm run build:android:bundle
```
Output: `android/app/build/outputs/bundle/release/app-release.aab`

### Android APK
```bash
npm run build:android
```
Output: `android/app/build/outputs/apk/release/app-release.apk`

### iOS (macOS only)
```bash
npm run build
npx cap sync ios
npx cap open ios
# Then: Product → Archive in Xcode
```

## Generate Keystore (First Time Only)
```bash
keytool -genkey -v -keystore roomezes-release.keystore -alias roomezes -keyalg RSA -keysize 2048 -validity 10000
```

## Version Update Locations
- `android/app/build.gradle` → versionCode & versionName
- `package.json` → version

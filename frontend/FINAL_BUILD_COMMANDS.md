# 🚀 FINAL BUILD COMMANDS

## For Android AAB (Google Play Store)

### Step 1: Build the web app and sync
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build
npx cap sync android
```

### Step 2: Build AAB (Unsigned - for testing)
```bash
cd android
.\gradlew bundleRelease
```
**Output:** `android\app\build\outputs\bundle\release\app-release.aab`

---

## For Signed AAB (Production)

### One-time setup: Generate Keystore
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
keytool -genkey -v -keystore roomezes-release.keystore -alias roomezes -keyalg RSA -keysize 2048 -validity 10000
```

### Create keystore.properties
Create file: `android\keystore.properties`
```properties
storePassword=YOUR_PASSWORD_HERE
keyPassword=YOUR_PASSWORD_HERE
keyAlias=roomezes
storeFile=../roomezes-release.keystore
```

### Update build.gradle
Add to `android\app\build.gradle` (before android block):
```gradle
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

Add inside android block (after defaultConfig):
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

Update buildTypes.release:
```gradle
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        signingConfig signingConfigs.release  // Add this line
    }
}
```

### Build Signed AAB
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build
npx cap sync android
cd android
.\gradlew bundleRelease
```
**Output:** `android\app\build\outputs\bundle\release\app-release.aab` (SIGNED)

---

## For iOS (macOS Required)

```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build
npx cap sync ios
npx cap open ios
```

Then in Xcode:
1. Select your team
2. Product → Archive
3. Distribute App

---

## Quick Test Commands

### Open in Android Studio
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run cap:android
```

### Build APK for testing
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build
npx cap sync android
cd android
.\gradlew assembleDebug
```
**Output:** `android\app\build\outputs\apk\debug\app-debug.apk`

---

## Version Update (Before Each Release)

Edit `android\app\build.gradle`:
```gradle
versionCode 2        // Increment by 1
versionName "1.0.1"  // Update version
```

---

## Clean Build (If Issues)

```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend\android
.\gradlew clean
.\gradlew build
```

---

## 📦 What to Upload to Play Store

File: `android\app\build\outputs\bundle\release\app-release.aab`

This is the signed AAB bundle that you upload to Google Play Console.

---

## ⚠️ Important Notes

1. **NEVER commit keystore files to git**
2. **Backup keystore and passwords** - you can't recover them
3. **Increment versionCode** for every Play Store upload
4. **Test AAB** before uploading to production

---

## 🎯 Ready to Build?

Run this now:
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build:android:bundle
```

Your AAB will be at:
`android\app\build\outputs\bundle\release\app-release.aab`

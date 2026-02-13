# Pre-Production Checklist

## ✅ Before Building for Production

### 1. App Configuration
- [ ] Update app version in `android/app/build.gradle`
  - [ ] Increment `versionCode` (integer)
  - [ ] Update `versionName` (e.g., "1.0.0")
- [ ] Update version in `package.json`
- [ ] Verify `appId` in `capacitor.config.ts` (com.roomezes.app)
- [ ] Verify `appName` in `capacitor.config.ts` (Roomezes)

### 2. Icons & Branding
- [ ] Replace default Android icons (all mipmap folders)
- [ ] Replace default iOS icons (AppIcon.appiconset)
- [ ] Update splash screen with brand colors
- [ ] Test icons on different device sizes

### 3. Android Signing
- [ ] Generate release keystore
- [ ] Create `keystore.properties` file
- [ ] Update `build.gradle` with signing config
- [ ] Store keystore securely (backup!)
- [ ] Document keystore passwords

### 4. Performance
- [ ] Test app on low-end devices
- [ ] Verify no horizontal scroll
- [ ] Check touch interactions
- [ ] Test back button behavior
- [ ] Verify splash screen timing
- [ ] Test offline functionality

### 5. Security
- [ ] Remove console.log statements
- [ ] Verify API keys are not exposed
- [ ] Set `webContentsDebuggingEnabled: false` in capacitor.config.ts
- [ ] Test HTTPS connections
- [ ] Verify Supabase RLS policies

### 6. Testing
- [ ] Test all major user flows
- [ ] Test on Android (multiple versions)
- [ ] Test on iOS (if applicable)
- [ ] Test payment flows (Razorpay)
- [ ] Test authentication (OTP, login)
- [ ] Test image uploads
- [ ] Test notifications (if implemented)

### 7. Store Listings
- [ ] Prepare app description
- [ ] Create screenshots (phone & tablet)
- [ ] Prepare feature graphic (1024x500)
- [ ] Write privacy policy URL
- [ ] Prepare promotional materials

### 8. Legal & Compliance
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Age rating determined
- [ ] Content rating questionnaire completed
- [ ] Data safety section filled

### 9. Build & Upload
- [ ] Build signed AAB: `npm run build:android:bundle`
- [ ] Test AAB on real device
- [ ] Upload to Google Play Console (Internal Testing)
- [ ] Test internal release
- [ ] Promote to Production

### 10. Post-Launch
- [ ] Monitor crash reports
- [ ] Check user reviews
- [ ] Monitor performance metrics
- [ ] Plan update schedule

## 🚨 Critical Reminders

1. **Never commit keystore files to git**
2. **Backup keystore and passwords securely**
3. **Test on real devices, not just emulators**
4. **Start with Internal Testing track**
5. **Increment versionCode for every upload**

## 📱 Minimum Requirements

### Android
- Min SDK: 22 (Android 5.1)
- Target SDK: 34 (Android 14)
- Permissions: Internet, Network State

### iOS
- Min iOS: 13.0
- Requires macOS with Xcode

## 🔗 Important Links

- [Google Play Console](https://play.google.com/console)
- [Apple Developer](https://developer.apple.com)
- [Capacitor Docs](https://capacitorjs.com/docs)

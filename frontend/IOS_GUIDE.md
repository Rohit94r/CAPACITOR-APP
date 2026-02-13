# iOS Configuration Guide

## Prerequisites
- macOS computer
- Xcode 14+ installed
- Apple Developer Account ($99/year)

## Initial Setup

### 1. Open iOS Project
```bash
cd c:\Users\Rohit\Desktop\app copy\Roomezess\frontend
npm run build
npx cap sync ios
npx cap open ios
```

### 2. Configure in Xcode

#### App Identity
1. Select "App" target in project navigator
2. General tab:
   - Display Name: `Roomezes`
   - Bundle Identifier: `com.roomezes.app`
   - Version: `1.0.0`
   - Build: `1`

#### Signing & Capabilities
1. Select your Team
2. Enable Automatic Signing
3. Verify Bundle Identifier matches

#### Deployment Info
- Minimum iOS: 13.0
- Devices: iPhone, iPad
- Orientation: Portrait (recommended)

### 3. App Icons
1. Open `App/App/Assets.xcassets/AppIcon.appiconset`
2. Drag and drop icons for each size
3. Required: 1024x1024 App Store icon

### 4. Launch Screen
1. Open `App/App/Base.lproj/LaunchScreen.storyboard`
2. Customize splash screen
3. Or use `App/App/Assets.xcassets/Splash.imageset`

## Build for Testing

### Simulator
1. Select simulator device (e.g., iPhone 14)
2. Product → Run (⌘R)

### Real Device
1. Connect iPhone/iPad via USB
2. Select device in Xcode
3. Product → Run (⌘R)
4. Trust developer on device

## Build for Production

### 1. Archive
1. Select "Any iOS Device (arm64)"
2. Product → Archive
3. Wait for archive to complete

### 2. Distribute
1. Window → Organizer
2. Select your archive
3. Click "Distribute App"
4. Choose distribution method:
   - **App Store Connect** (for App Store)
   - **Ad Hoc** (for testing)
   - **Enterprise** (if applicable)

### 3. Upload to App Store Connect
1. Select "Upload"
2. Choose signing options (Automatic recommended)
3. Click "Upload"
4. Wait for processing (10-30 minutes)

## App Store Connect Setup

### 1. Create App
1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. My Apps → + → New App
3. Fill details:
   - Platform: iOS
   - Name: Roomezes
   - Primary Language: English
   - Bundle ID: com.roomezes.app
   - SKU: roomezes-app

### 2. App Information
- Category: Education / Lifestyle
- Content Rights: Yes (if applicable)
- Age Rating: Complete questionnaire

### 3. Pricing
- Price: Free or Paid
- Availability: All countries or specific

### 4. Prepare for Submission
- Screenshots (required sizes)
- App Preview (optional video)
- Description
- Keywords
- Support URL
- Privacy Policy URL

### 5. Build Selection
- Select uploaded build
- Add "What's New" text
- Submit for Review

## Required Screenshots

### iPhone 6.7" (iPhone 14 Pro Max)
- 1290 x 2796 pixels
- At least 3 screenshots

### iPhone 6.5" (iPhone 11 Pro Max)
- 1242 x 2688 pixels
- At least 3 screenshots

### iPad Pro 12.9" (if supporting iPad)
- 2048 x 2732 pixels
- At least 3 screenshots

## Info.plist Configuration

Key settings in `App/App/Info.plist`:

```xml
<key>CFBundleDisplayName</key>
<string>Roomezes</string>

<key>NSCameraUsageDescription</key>
<string>To upload photos</string>

<key>NSPhotoLibraryUsageDescription</key>
<string>To select photos</string>

<key>UIRequiresFullScreen</key>
<true/>
```

## Version Updates

### Update Version
1. Open Xcode
2. Select App target
3. General tab:
   - Version: 1.0.1 (increment)
   - Build: 2 (increment)

### Or via command line
Edit `ios/App/App.xcodeproj/project.pbxproj`:
```
MARKETING_VERSION = 1.0.1;
CURRENT_PROJECT_VERSION = 2;
```

## Common Issues

### Code Signing Error
- Verify Apple Developer account is active
- Check Bundle Identifier is unique
- Enable Automatic Signing

### Build Failed
```bash
cd ios/App
pod install
pod update
```

### Simulator Not Working
- Xcode → Preferences → Locations
- Verify Command Line Tools selected

## TestFlight (Beta Testing)

### 1. Upload Build
- Follow archive steps above
- Select "TestFlight" distribution

### 2. Add Testers
- Internal: Up to 100 (your team)
- External: Up to 10,000 (requires review)

### 3. Share Link
- Testers install TestFlight app
- Send invite link
- They can install and test

## Production Checklist

- [ ] App icons added (all sizes)
- [ ] Launch screen configured
- [ ] Version and build numbers set
- [ ] Signing configured
- [ ] Archive created successfully
- [ ] Uploaded to App Store Connect
- [ ] Screenshots prepared
- [ ] App description written
- [ ] Privacy policy URL added
- [ ] Support URL added
- [ ] Age rating completed
- [ ] Submitted for review

## Review Process

- Initial review: 24-48 hours
- Updates: Usually faster
- Rejections: Address issues and resubmit

## Post-Launch

- Monitor crash reports in Xcode Organizer
- Check reviews in App Store Connect
- Respond to user feedback
- Plan updates

## Useful Commands

```bash
# Clean build
cd ios/App
xcodebuild clean

# Update pods
pod install --repo-update

# Build from command line
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release

# Create IPA
xcodebuild -exportArchive -archivePath App.xcarchive -exportPath ./build -exportOptionsPlist ExportOptions.plist
```

## Resources

- [Apple Developer](https://developer.apple.com)
- [App Store Connect](https://appstoreconnect.apple.com)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

---

**Note:** iOS development requires macOS. If you're on Windows, you'll need:
- A Mac computer
- Cloud Mac service (MacStadium, MacinCloud)
- Or hire an iOS developer

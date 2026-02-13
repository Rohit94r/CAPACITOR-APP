# App Icon Setup Guide

## Required Icon Sizes

### Android
Place in `android/app/src/main/res/`:

```
mipmap-mdpi/
  ├── ic_launcher.png (48x48)
  └── ic_launcher_round.png (48x48)

mipmap-hdpi/
  ├── ic_launcher.png (72x72)
  └── ic_launcher_round.png (72x72)

mipmap-xhdpi/
  ├── ic_launcher.png (96x96)
  └── ic_launcher_round.png (96x96)

mipmap-xxhdpi/
  ├── ic_launcher.png (144x144)
  └── ic_launcher_round.png (144x144)

mipmap-xxxhdpi/
  ├── ic_launcher.png (192x192)
  └── ic_launcher_round.png (192x192)
```

### iOS
Place in `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

Required sizes:
- 20x20 (@2x, @3x)
- 29x29 (@2x, @3x)
- 40x40 (@2x, @3x)
- 60x60 (@2x, @3x)
- 76x76 (@1x, @2x)
- 83.5x83.5 (@2x)
- 1024x1024 (@1x)

## Quick Generation Tools

### Online Tools:
1. **appicon.co** - Upload 1024x1024, get all sizes
2. **makeappicon.com** - Free icon generator
3. **icon.kitchen** - Android adaptive icons

### Command Line:
```bash
# Install ImageMagick
# Then resize:
magick convert icon-1024.png -resize 48x48 ic_launcher_mdpi.png
```

## Adaptive Icons (Android 8.0+)

Create `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
```

## Current Status
- Default Capacitor icons are in place
- Replace with your branding before production release

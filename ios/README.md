# AKHSS Practice for iPhone

Native SwiftUI app containing your ten original HTML mock tests in WKWebView. Requires iOS 17 or later. The original root HTML files are unchanged; bundled copies live in AKHSSPractice/Tests. The bundled Day 6 copy fixes two original JavaScript syntax errors. Day numbers in the app follow filenames, even where original page headings use different numbers.

## Install on your iPhone

1. Open `AKHSSPractice.xcodeproj` in Xcode.
2. Open Xcode > Settings > Accounts and add your Apple account.
3. Connect your unlocked iPhone to the Mac by USB and accept Trust prompts.
4. Select the blue AKHSSPractice project in the left sidebar, select the AKHSSPractice target, and open Signing & Capabilities.
5. Enable Automatically manage signing and choose your team (Personal Team works for personal testing). If the bundle identifier is unavailable, change `com.akhss.practice` to something unique, such as `com.yourname.akhsspractice`.
6. Choose your iPhone in the device selector at the top of Xcode.
7. Enable Settings > Privacy & Security > Developer Mode on the iPhone if prompted, then follow the restart/confirmation instructions.
8. Click Run (triangle), or press Command-R. Xcode signs, installs, and opens the app.
9. If iOS asks you to trust the developer, follow its instructions in Settings > General > VPN & Device Management, then reopen the app.

Keep internet access available for Tailwind styling and Google fonts. Questions are bundled locally. This is a development install, not an App Store release. Personal Team provisioning may expire and require running from Xcode again.

Apple's device setup guide: https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices

## Behavior and limitations

- Existing question, timer, grading, and review behavior comes from each HTML file.
- Leaving a test asks for confirmation. Attempts are not persisted across navigation, app termination, or reloads.
- Original PDF buttons open native iOS printing. Use the print preview's sharing controls to save a PDF when available.
- Background timer behavior follows the original JavaScript, so keep the app in the foreground during timed tests.
- Styling and fonts still depend on external services. Fully offline styling is not included.
- A custom app icon and App Store distribution setup are not included.

## Validation

Unsigned iPhone device build passed with Xcode:

```sh
xcodebuild -project ios/AKHSSPractice.xcodeproj -scheme AKHSSPractice -sdk iphoneos -configuration Debug -derivedDataPath /tmp/akhss-build CODE_SIGNING_ALLOWED=NO build
```

Run that command from the repository root. Simulator launch was blocked by the execution environment. Device installation, visual layout, test interaction, and printing still require verification on a simulator or iPhone.

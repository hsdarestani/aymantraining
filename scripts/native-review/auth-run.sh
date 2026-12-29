#!/usr/bin/env bash
set -euo pipefail
bundle=com.smarbiz.bedifferent
if [[ $1 == ios ]]; then
  source scripts/native-review/boot-ios.sh
  ditto -x -k shell/*.zip sample
  app=$(find "$PWD/sample" -maxdepth 1 -name '*.app' | head -1)
  # Simulator Keychain uses Xcode's embedded entitlement section. Do not
  # transplant device entitlements onto the host's ad hoc signature.
  executable="$app/$(/usr/libexec/PlistBuddy -c 'Print :CFBundleExecutable' "$app/Info.plist")"
  xcrun otool -arch "$(uname -m)" -l "$executable" > "$RUNNER_TEMP/load.txt"
  grep -q 'sectname __entitlements' "$RUNNER_TEMP/load.txt"
  strings "$executable" > "$RUNNER_TEMP/identifiers.txt"
  grep -Fq "884MVA2MD5.$bundle" "$RUNNER_TEMP/identifiers.txt"
  (cd auth-copy && ./node_modules/.bin/expo export:embed --entry-file node_modules/expo-router/entry.js --platform ios --dev false --bundle-output "$app/main.jsbundle" --assets-dest "$app")
  codesign --force --sign - "$app"
  codesign --verify --deep --strict "$app"
  xcrun simctl install "$id" "$app"
else
  adb install "$(find shell -name app-debug.apk | head -1)"
  for port in 8081 8089 3391; do adb reverse tcp:$port tcp:$port; done
  (cd auth-copy && exec ./node_modules/.bin/expo start --offline --port 8081 --no-dev --minify > ../metro.log 2>&1) &
  for _ in {1..45}; do curl -sf http://localhost:8081/status && break; sleep 2; done
  curl -fsS http://localhost:8081/status
fi
python3 scripts/native-review/auth-capture.py "$1" &
driver=$!
if [[ $1 == ios ]]; then
  launch_review_app "$bundle"
else
  adb shell am start -n "$bundle/.MainActivity"
fi
if ! wait "$driver"; then
  if [[ $1 == android ]]; then
    grep -A8 ' ERROR ' metro.log | tail -25 || true
    adb logcat -d -s ReactNativeJS:E AndroidRuntime:E | tail -20
    adb exec-out screencap -p > screens/failed.png
  else
    xcrun simctl io "$id" screenshot screens/failed.png
  fi
  exit 1
fi

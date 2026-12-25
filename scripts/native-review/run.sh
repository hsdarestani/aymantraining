#!/usr/bin/env bash
# Run only on an empty CI simulator or emulator. Packages for delivery never use this script.
set -euo pipefail
bundle=com.smarbiz.bedifferent
if [[ $1 == ios ]]; then
  id=$(xcrun simctl list devices available -j | python3 -c 'import json,sys; print(next(d["udid"] for r,ds in json.load(sys.stdin)["devices"].items() if "iOS" in r for d in ds if "iPhone" in d["name"]))')
  xcrun simctl boot "$id"
  xcrun simctl bootstatus "$id" -b
  ditto -x -k shell/*.zip sample
  app=$(find "$PWD/sample" -maxdepth 1 -name '*.app' | head -1)
  codesign -d --entitlements :- "$app" > signing.plist 2>/dev/null
else
  adb install "$(find shell -name app-debug.apk | head -1)"
  adb reverse tcp:8081 tcp:8081
  adb reverse tcp:8089 tcp:8089
fi
status=0
for phase in before after; do
  python3 scripts/native-review/prepare.py "$phase"
  if [[ $1 == ios ]]; then
    (cd "capture-$phase" && ./node_modules/.bin/expo export:embed --entry-file node_modules/expo-router/entry.js --platform ios --dev false --bundle-output "$app/main.jsbundle" --assets-dest "$app")
    codesign --force --sign - --entitlements signing.plist "$app"
    xcrun simctl install "$id" "$app"
    for attempt in 1 2 3; do
      if xcrun simctl launch "$id" "$bundle"; then break; fi
      sleep 12
    done
  else
    (cd "capture-$phase" && exec ./node_modules/.bin/expo start --offline --port 8081 --no-dev --minify > ../metro.log 2>&1) &
    metro=$!
    for _ in {1..30}; do
      if curl -sf http://localhost:8081/status; then break; fi
      sleep 2
    done
    adb shell am start -n "$bundle/.MainActivity"
  fi
  python3 scripts/native-review/capture.py "$phase" "$1" || status=1
  if [[ $1 == ios ]]; then
    xcrun simctl terminate "$id" "$bundle" || true
    xcrun simctl uninstall "$id" "$bundle"
  else
    tail -10 metro.log
    adb logcat -d -s ReactNativeJS:E AndroidRuntime:E | tail -40
    adb shell am force-stop "$bundle"
    kill "$metro" || true
    wait "$metro" || true
  fi
done
exit "$status"

#!/usr/bin/env bash
# Source this file on a fresh macOS runner. Use a new device on the matching SDK.
set -euo pipefail
sdk=$(xcrun --sdk iphonesimulator --show-sdk-version | tr . -)
runtime=$(xcrun simctl list runtimes available -j | python3 -c '
import json,sys
items=[x for x in json.load(sys.stdin)["runtimes"] if x.get("isAvailable") and ".iOS-" in x["identifier"]]
items.sort(key=lambda x:(x["identifier"].endswith("-"+sys.argv[1]),tuple(map(int,x["version"].split(".")))),reverse=True)
print(items[0]["identifier"])' "$sdk")
echo "Starting simulator $runtime on $(uname -m)"
id=$(xcrun simctl create ReviewPhone com.apple.CoreSimulator.SimDeviceType.iPhone-16 "$runtime")
xcrun simctl boot "$id"
open -a Simulator --args -CurrentDeviceUDID "$id"
xcrun simctl bootstatus "$id" -b
xcrun simctl spawn "$id" launchctl print system/com.apple.SpringBoard >/dev/null || true
xcrun simctl ui "$id" appearance light
export REVIEW_SIMULATOR="$id"
launch_review_app() {
  local bundle="$1"
  xcrun simctl get_app_container "$id" "$bundle"
  sleep 10
  for attempt in 1 2 3; do
    if xcrun simctl launch "$id" "$bundle"; then return 0; fi
    if [[ $attempt == 1 ]]; then
      xcrun simctl shutdown "$id"
      xcrun simctl boot "$id"
      xcrun simctl bootstatus "$id" -b
    fi
    sleep 12
  done
  xcrun simctl spawn "$id" log show --last 3m --style compact --predicate 'eventMessage CONTAINS[c] "com.smarbiz.bedifferent" OR eventMessage CONTAINS[c] "BEDIFFERENT.app"' | tail -75 || true
  return 1
}

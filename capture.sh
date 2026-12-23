set -eu
mkdir -p captures
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb reverse tcp:8081 tcp:8081
adb shell input keyevent 82
adb shell pm grant com.smarbiz.bedifferent android.permission.POST_NOTIFICATIONS || true
adb shell am start -n com.smarbiz.bedifferent/.MainActivity
sleep 5
adb shell screenrecord --time-limit 28 /sdcard/tour.mp4 &
sleep 6
adb exec-out screencap -p >captures/start.png
sleep 10
adb exec-out screencap -p >captures/calendar.png
sleep 10
adb exec-out screencap -p >captures/training.png
sleep 4
adb pull /sdcard/tour.mp4 captures/
adb logcat -d -s ReactNativeJS AndroidRuntime | tail -60

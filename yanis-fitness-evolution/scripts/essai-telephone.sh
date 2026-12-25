#!/usr/bin/env bash
# Essai de l'APK sur un téléphone virtuel : ouverture, plantages, rappels, chrono écran éteint.
set -uo pipefail
mkdir -p essai; PKG=app.yanis.fitness.evolution; FAIL=0
adb logcat -c
adb install -r apk/app-release.apk || exit 1
adb shell am start -W -n $PKG/.MainActivity | tee essai/demarrage.txt
sleep 25
adb exec-out screencap -p > essai/1-ouverture.png
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS 2>/dev/null
adb shell input keyevent KEYCODE_BACK; sleep 2
adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 8
adb exec-out screencap -p > essai/2-accueil.png
adb shell dumpsys alarm | grep -A3 -i "$PKG" | head -40 > essai/rappels.txt
adb shell ls -la "/sdcard/Documents/Yanis\ Fitness/" > essai/sauvegardes.txt 2>&1
adb shell uiautomator dump /sdcard/ecran.xml >/dev/null 2>&1; adb pull /sdcard/ecran.xml essai/ecran.xml >/dev/null 2>&1
adb logcat -d > essai/journal.txt
grep -E "FATAL EXCEPTION|AndroidRuntime.*$PKG" essai/journal.txt && FAIL=1
adb shell pidof $PKG || FAIL=1
adb uninstall $PKG
adb logcat -c
(cd android && ./gradlew connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class=app.yanis.fitness.evolution.TimerServiceTest --no-daemon) || FAIL=1
adb logcat -d > essai/journal-chrono.txt
cp -r android/app/build/reports/androidTests essai/ 2>/dev/null
exit $FAIL

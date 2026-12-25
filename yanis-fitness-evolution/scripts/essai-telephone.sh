#!/usr/bin/env bash
# Essai de l'APK sur un téléphone virtuel : ouverture, plantages, rappels, chrono écran éteint.
set -uo pipefail
mkdir -p essai; PKG=app.yanis.fitness.evolution; FAIL=0
timeout 60 adb logcat -c
(cd android && timeout 900 ./gradlew connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class=app.yanis.fitness.evolution.TimerServiceTest --no-daemon 2>&1 | tee ../essai/chrono.txt; exit ${PIPESTATUS[0]}) || FAIL=1
timeout 90 adb logcat -d > essai/journal-chrono.txt
timeout 60 adb uninstall $PKG
timeout 90 adb logcat -c
timeout 90 adb install -r apk/app-release.apk || exit 1
timeout 90 adb shell am start -W -n $PKG/.MainActivity | tee essai/demarrage.txt
sleep 25
timeout 60 adb exec-out screencap -p > essai/1-ouverture.png
timeout 90 adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS 2>/dev/null
timeout 90 adb shell input keyevent KEYCODE_BACK; sleep 2
timeout 90 adb shell am start -W -n $PKG/.MainActivity >/dev/null; sleep 8
timeout 60 adb exec-out screencap -p > essai/2-accueil.png
timeout 90 adb shell dumpsys alarm | grep -A3 -i "$PKG" | head -40 > essai/rappels.txt
timeout 90 adb shell ls -la "/sdcard/Documents/Yanis\ Fitness/" > essai/sauvegardes.txt 2>&1
timeout 60 adb shell uiautomator dump /sdcard/ecran.xml >/dev/null 2>&1; timeout 60 adb pull /sdcard/ecran.xml essai/ecran.xml >/dev/null 2>&1
timeout 90 adb logcat -d > essai/journal.txt
grep -E "FATAL EXCEPTION|AndroidRuntime.*$PKG" essai/journal.txt && FAIL=1
timeout 90 adb shell pidof $PKG || FAIL=1
cp -r android/app/build/reports/androidTests essai/ 2>/dev/null
echo "resultat=$FAIL" > essai/resultat.txt; exit $FAIL

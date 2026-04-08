#!/bin/bash

export ANDROID_HOME=/home/living-room/Android/Sdk
export JAVA_HOME=/home/living-room/.sdkman/candidates/java/current

echo "Starting Pixel 9 emulator (no snapshot)..."
$ANDROID_HOME/emulator/emulator -avd Pixel_9_API35 -no-snapshot &

echo "Waiting for device to boot..."
$ANDROID_HOME/platform-tools/adb wait-for-device

echo "Emulator ready. Run 'npm run android' to launch the app."

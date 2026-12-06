#!/usr/bin/env bash
#
# One-time iOS setup, run on the Mac after the iOS platform exists:
#
#   npm install
#   npm install @capacitor/ios
#   npx cap add ios
#   bash scripts/setup-ios.sh
#   npx cap sync ios
#
# Adds the permission (purpose) strings Apple requires for every capability
# the app uses — a missing one is an automatic rejection (ITMS-90683) or a
# crash the first time the permission is requested — and installs the app's
# privacy manifest. Safe to re-run: existing values are replaced.
#
# Still to do by hand in Xcode afterwards (Signing & Capabilities tab):
#   + HealthKit, + In-App Purchase, and drag App/PrivacyInfo.xcprivacy into
#   the "App" target if it isn't listed there yet.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLIST="$ROOT/ios/App/App/Info.plist"
PB=/usr/libexec/PlistBuddy

[ "$(uname -s)" = "Darwin" ] || { echo "Run this on a Mac."; exit 1; }
[ -f "$PLIST" ] || { echo "No $PLIST — run 'npx cap add ios' first."; exit 1; }

set_string() {
  "$PB" -c "Delete :$1" "$PLIST" >/dev/null 2>&1 || true
  "$PB" -c "Add :$1 string $2" "$PLIST"
  echo "  set $1"
}

set_bool() {
  "$PB" -c "Delete :$1" "$PLIST" >/dev/null 2>&1 || true
  "$PB" -c "Add :$1 bool $2" "$PLIST"
  echo "  set $1 = $2"
}

echo "Updating $PLIST"

# Photo pickers (avatar, workout photo, AI equipment photo) offer "Take Photo".
set_string NSCameraUsageDescription "Racked uses the camera when you take a photo for your profile picture, a workout, or to show the AI workout generator the equipment at your gym."
set_string NSPhotoLibraryUsageDescription "Racked uses your photo library when you choose a picture for your profile, a workout, or the AI workout generator."

# Gym search "Use my location".
set_string NSLocationWhenInUseUsageDescription "Racked uses your location only when you tap Use my location, to find gyms near you. It is sent to our places-search provider to rank results and is not stored."

# Apple Health sync. The plugin also asks for read access to workouts and
# active energy, so both strings are required.
set_string NSHealthUpdateUsageDescription "Racked saves your finished workouts and estimated active calories to Apple Health, if you allow it."
set_string NSHealthShareUsageDescription "Racked does not read your Health data. iOS asks for this access alongside saving workouts, and Racked only writes your finished workouts."

# HTTPS only, no custom encryption — skips the export-compliance question on
# every upload.
set_bool ITSAppUsesNonExemptEncryption false

cp "$ROOT/native/ios/PrivacyInfo.xcprivacy" "$ROOT/ios/App/App/PrivacyInfo.xcprivacy"
echo "Copied privacy manifest to ios/App/App/PrivacyInfo.xcprivacy"

echo
echo "Done. Now in Xcode (open ios/App/App.xcworkspace):"
echo "  1. Signing & Capabilities: add HealthKit and In-App Purchase."
echo "  2. Make sure PrivacyInfo.xcprivacy is in the App target (drag it in if not)."
echo "  3. npx cap sync ios"

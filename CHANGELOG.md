# Changelog

## 0.1.0-alpha.10

- Fixes iOS Simulator H.264 stream staying stuck on loading on static screens by switching the `VideoToolbox` encoder to Constrained Baseline all-IDR frames with startup/trailing flush frames, eliminating Chromium `VideoDecoder` DPB frame-hold latency (~50ms first paint, 0–1ms per-frame decode latency).

## 0.1.0-alpha.9

- Upgrades HarmonyOS preview from screenshot polling to real-time `uitest_agent` streaming over `hdc fport` (auto-discovered from local DevEco Studio or `DSH_MOBILE_HARMONY_AGENT`) with single-slot latest-frame backpressure and persistent socket RPC input, with automatic fallback to `snapshot_display`.
- Upgrades iOS Simulator preview on macOS to 60fps hardware-encoded H.264 streaming via `CoreSimulator` (`IOSurface`) + `VideoToolbox` into the WebCodecs decoder (no Screen Recording permission required), and adds persistent `axe serve` live cursor-following touch (`down` / `move` / `up`) with automatic fallback.

## 0.1.0-alpha.8

- Adds iOS Simulator touch, long-press, swipe, Home/Lock buttons, keyboard/text input (with clipboard paste fallback for non-ASCII text), and accessibility UI layout snapping on macOS via AXe (`v2.2.0`), with one-click installation in Environment Setup.
- Adds a dedicated **iOS Simulator** tab in Environment Setup on macOS to probe `xcrun simctl`, booted simulators, `AXe`, screen capture, input, accessibility layout tree, and Simulator Media access.

## 0.1.0-alpha.7

- Adds HarmonyOS NEXT / OpenHarmony (`hdc`) environment capability detection in Environment Setup (detecting `hdc`, device connection, `snapshot_display` / `uitest screenCap`, `uitest uiInput`, `uitest dumpLayout`, `hdc file recv`, and `hdc fport`).
- Adds HarmonyOS device discovery, continuous frame preview, touch/long-press/swipe/key/text input, ArkUI JSON layout tree snapping, screenshot/frame recording, and device file browsing/download.

## 0.1.0-alpha.6

- Compacts the preview header by merging device navigation buttons into the action bar as tooltipped icon controls and tightening toolbar and stage spacing so the device screen gets more vertical space.

## 0.1.0-alpha.5

- Commits the built client bundle (`dist/client.js`) to the repository so installing directly from GitHub (`github:ytlog/mobile-dev-preview`) loads the sidebar UI without running build scripts.

## 0.1.0-alpha.4

- Removes the `engines` version constraints (`dsh` and `node`) from `package.json` so the plugin can load on newer DeepSeek Harness releases such as `0.3.0-rc.1`.

## 0.1.0-alpha.3

- Combines preview and device control in one live view. Annotation still freezes the frame and pauses device input.
- Includes the MIT License and third-party notices in the installation package.

## 0.1.0-alpha.2

- Adds English and Simplified Chinese to the plugin interface.
- Bundles the interface SVG icons so the preview can load when the host lacks those icon exports.
- Adds one-click installation for preview tools and a button to prepare a connected iPhone.
- Links directly to driver updates and Apple Devices on Windows.

## 0.1.0-alpha.1

- Adds the DeepSeek Harness device preview sidebar with USB device selection and reconnection.
- Supports Android live preview and control through scrcpy, with iPhone mirroring and screenshot modes on supported setups.
- Adds UI layout snapping and links each annotation to a quote and PNG in the conversation draft.
- Adds screenshot annotation for booted iOS simulators on macOS.
- Adds device buttons and keyboard shortcuts, plus read-only file browsing and downloads.
- Adds PNG screenshots, local screen recording, and camera launch for Android devices.

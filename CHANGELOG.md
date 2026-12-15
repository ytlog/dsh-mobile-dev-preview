# Changelog

## 0.1.5

- Fix false preview conflicts when the same panel reconnects after returning to the foreground.
- Keep live iPhone previews connected for 10 seconds during brief tab switches.
- Show USB preview frames while touch support is being detected and reuse recent device scans.

Automated tests cover delayed touch detection and tab switching. Physical iPhone verification is pending.

## 0.1.4

- When iOS 27 or later reports a missing developer disk image during preview startup, mount it on the selected USB iPhone and retry once.
- If the image is still missing, show recovery steps in English or Chinese.

Automated tests cover recovery and the retry limit. Physical iPhone verification is pending.

## 0.1.3

- Add Layout Grid to iPhone, iOS Simulator and HarmonyOS annotations. The grid uses matching WDA, AXe or ArkUI control bounds when available.
- Estimate selectable regions from the frozen frame when control data is unavailable. Estimated regions are labeled. Blank screens show reference lines only.
- Prioritize USB discovery to remove disconnected iPhones, check configured WDA sessions and ignore stale device list responses.
- Keep booted iOS simulators selectable and mark them as running in the background when their windows are closed.

Physical iPhone and HarmonyOS layout capture still need end-to-end verification.

## 0.1.2

- Add continuous USB preview for iPhones running iOS 18.6 and other versions before iOS 27. Instruments capture is capped at 15 fps. Actual frame rates vary. If the persistent connection fails, screenshots refresh automatically.
- Detect available touch services and running WebDriverAgent runners over USB. On view-only devices, control requires a signed, running WebDriverAgent. [Setup guide](https://github.com/ytlog/dsh-mobile-dev-preview/blob/v0.1.2/docs/advanced.zh-CN.md)
- Improve iPhone tool installation with cached downloads, longer timeouts, Python 3.12 preference and clearer error messages. Add a [Mac diagnostic script](https://github.com/ytlog/dsh-mobile-dev-preview/blob/v0.1.2/scripts/check-iphone-mac.command).

The iOS 18.6 tests use simulated device services. Physical iPhone streaming and control still need end-to-end verification.

## 0.1.1

- Discover physical iPhones through Xcode, pymobiledevice3 and go-ios. Merge duplicate devices and retry with USB serials when device metadata is unavailable.
- Support iPhone screenshots through pymobiledevice3 with go-ios as a fallback. Allow more time for CoreDevice to start.
- Enable native touch, keys and text paste on supported iOS Simulator runtimes without installing AXe. AXe remains available for UI snapping and input fallback.
- Reduce simulator video traffic by encoding changes between frames and limiting redundant keyframes.

## 0.1.0

First stable release for **Android**, **iOS Simulator**, **iPhone (iOS 27+)**, and **HarmonyOS** across **macOS**, **Windows**, and **Ubuntu Linux**.

### New since `0.1.0-alpha.10`

- **Ubuntu Linux cross-platform support**: adds verified `linux-x64` and `linux-arm64` download assets (`uv`, `FFmpeg`, `go-ios`, Platform-Tools, `scrcpy`) and expands Linux/Windows tool discovery for `hdc`, DevEco Studio `uitest_agent`, `adb`, and `scrcpy`.
- **HarmonyOS real-time cursor-following drag & frame backpressure**: dispatches live `touchDown` / `touchMove` / `touchUp` gestures via `uitest_agent` `Gestures` RPC (with automatic fallback to `Driver.click`/`Driver.swipe` on older agents), adds client-side latest-frame drop protection in `harmonyVideo`, and automatically re-acquires `Driver` references after RPC reconnects.
- **iOS Simulator reliability & latency polish**: pre-warms `axe serve` display metrics on session startup, routes UI layout dumps through the persistent `axe serve` process, auto-restarts `axe serve` if it exits unexpectedly, and prunes stale compiled `ios-sim-stream-*` helpers.
- **Faster connection, wheel scrolling & smarter polling**: targeted single-platform lookup when connecting to a specific device, canvas mouse-wheel scrolling translated to pointer swipes across all interactive devices, adaptive 15s device polling while connected, and live streaming readiness indicators in **Environment Setup**.
- **3-OS CI verification**: runs the automated test suite on Ubuntu, macOS, and Windows in GitHub Actions before packaging releases.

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

- Commits the built client bundle (`dist/client.js`) to the repository so installing directly from GitHub (`github:ytlog/dsh-mobile-dev-preview`) loads the sidebar UI without running build scripts.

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

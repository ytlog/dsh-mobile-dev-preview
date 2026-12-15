# Mobile Dev Preview

English · [简体中文](README.zh-CN.md)

**Debug mobile UI alongside your AI conversation in DeepSeek Harness.**  
Mobile Dev Preview brings your Android phone/emulator, iPhone, iOS Simulator, or HarmonyOS device into the Harness right sidebar—so you can interact with the app, point directly at a UI issue on screen, and drop a numbered screenshot with your note straight into the chat draft.

No more taking screenshots on your phone, transferring files to your computer, or trying to explain *"that small button near the bottom right."*

![Android screen annotated in the DeepSeek Harness sidebar, with its numbered screenshot and note reference attached to the conversation draft](assets/screenshots/android-annotation-light.png)

## Key features

- **Pinpoint UI annotations** — Freeze the current screen, click to snap onto a UI element on Android, iOS Simulator (with AXe), or HarmonyOS (automatically capturing its control type and resource ID when available), or drag a box / drop a point anywhere on the screen. Each sidebar mark, draft quote, and numbered screenshot stays linked in sync: deleting any one removes the other two.
- **Live preview & direct control** — Switch between connected devices right inside the sidebar. Tap, live-drag, scroll with the mouse wheel, paste text, and trigger hardware buttons (Back, Home, Volume, Mute, Power, Lock) directly from your desktop across supported Android, iOS, and HarmonyOS devices.
- **Screenshots, recording & device files** — Save clean PNG screenshots or record screen clips (up to 5 minutes) from the **Capture** menu. Browse and download files from device storage (up to 32 MiB per file), or launch the Android camera and pull newly captured photos via **Capture → Device files**.
- **Local-first by design** — Live screen streams stay strictly on your computer. Only the screenshots you explicitly add to the draft are attached to your conversation.

## Supported devices

| Device & OS | Preview & Control | Annotations | Capture & Files |
| --- | --- | --- | --- |
| **Android** (phone or emulator, macOS / Windows / Ubuntu) | Live video via scrcpy; touch, swipe, wheel scroll, text paste, and hardware shortcuts | Auto-snap to UI controls, manual box, or point | PNG screenshot, live video recording, camera launch, shared storage browsing |
| **iOS Simulator** (macOS) | Live 60fps H.264 video via CoreSimulator + VideoToolbox; live cursor-following drag, tap, wheel scroll, text input, and Home/Lock via native runtime input or AXe | Auto-snap to UI controls with AXe; manual box or point | PNG screenshot, live video recording, Simulator Media browsing |
| **iPhone compatibility preview (including iOS 18.6)** | Continuous USB frames with optional native input or [WebDriverAgent](docs/advanced.md) | Manual box or point | Screenshot and recording |
| **iPhone on iOS 27+** (USB, macOS / Windows / Ubuntu) | Live HEVC video via CoreDevice (with H.264 FFmpeg fallback); touch, swipe, wheel scroll, keyboard, and supported shortcuts | Manual box or point | PNG screenshot, live video recording, USB Media browsing |
| **HarmonyOS** (phone or emulator, macOS / Windows / Ubuntu) | Live real-time streaming via `uitest_agent` over `hdc fport` (with `snapshot_display` fallback); live cursor-following drag, tap, long-press, wheel scroll, text paste, and hardware shortcuts | Auto-snap to ArkUI controls, manual box, or point | PNG screenshot, live video recording, accessible device file browsing |

Freeze an iOS or HarmonyOS preview and select **Layout Grid**. The grid uses a matching control tree from WDA in iPhone compatibility mode, AXe on Simulator or ArkUI on HarmonyOS. When unavailable, the overlay labels estimated regions or shows reference lines on blank screens. Hold Shift to bypass snapping.

> [!NOTE]
> Have an older iPhone, need H.264 fallback decoding, or want to attach an existing WebDriverAgent session? See [Device setup and fallback modes](docs/advanced.md#device-setup).

## Quick start

> **Requirements** — Support begins with stable releases of DeepSeek Harness (DSH).

### 1. Install the plugin

1. Open the [v0.1.4 release](https://github.com/ytlog/dsh-mobile-dev-preview/releases/tag/v0.1.4) and download [`dsh-mobile-dev-preview-0.1.4.tgz`](https://github.com/ytlog/dsh-mobile-dev-preview/releases/download/v0.1.4/dsh-mobile-dev-preview-0.1.4.tgz) from **Assets**. Keep the `.tgz` file intact.
2. In DeepSeek Harness Desktop, open **Plugins → Add plugin**. If prompted, choose **Install a third-party plugin**.
3. Select the local file or path option, then select the downloaded `.tgz` or paste its absolute path. Restart Harness when prompted.

Prefer the terminal? See [Install with the CLI](docs/advanced.md#install-with-the-cli).

### 2. Connect your device

Open **Device Preview** from the conversation header or composer toolbar, then click **Environment Setup** in the preview toolbar. The setup panel automatically checks required dependencies, reuses compatible tools already on your machine, and lets you install anything missing.

| Device | First-time setup |
| --- | --- |
| **Android (macOS / Windows / Ubuntu)** | Start an Android emulator or connect an unlocked phone over USB. On a physical phone, enable **USB debugging** and accept the authorization prompt. Use **Environment Setup → Android** to install missing Platform-Tools and the scrcpy server. |
| **iOS Simulator (macOS)** | Install an iOS Simulator runtime in Xcode, boot a simulator, and refresh the device list in Harness. Live 60fps H.264 streaming activates automatically when Xcode Command Line Tools (`clang`) are available; supported runtimes provide native input. **AXe** adds UI control snapping and fallback input. |
| **iPhone, iOS 27+ (macOS / Windows / Ubuntu)** | Connect over USB, unlock the phone, tap **Trust This Computer**, and enable **Developer Mode** (on Ubuntu, ensure `usbmuxd` is installed and running). In **Environment Setup → iPhone**, click **Install iPhone tools**, then **Prepare iPhone**. |
| **HarmonyOS (macOS / Windows / Ubuntu)** | Install DevEco Studio or Command Line Tools (`hdc` is auto-detected; real-time streaming auto-discovers `uitest_agent` from DevEco Studio or `DSH_MOBILE_HARMONY_AGENT`), then start a HarmonyOS emulator or connect a USB device with Developer Mode enabled. Verify capabilities in **Environment Setup → HarmonyOS**. |

Pick your device from the list and click **Connect**. On Windows, use **Open driver updates** or **Get Apple Devices** in Environment Setup. If the device still does not appear, see [Device setup and troubleshooting](docs/advanced.md#device-setup).

### 3. Add your first annotation

1. Navigate to the screen you want to discuss and click **Annotate** to freeze the frame.
2. **Select the target:** drag a box around the issue, or—on Android—hover and click a UI control once the layout loads.
3. **Describe the change:** write your note in the popup and click **Add to Draft**.

Verify that the numbered PNG and note reference appear in your composer draft, then send your message with an image-capable model.

## Demo videos

### Screen annotations & synced draft references

Snap to Android UI controls or draw a region on iOS Simulator, attach the note and numbered screenshot to the draft, and remove linked annotations from either side.

https://github.com/user-attachments/assets/b62e1a26-1f49-473c-b846-44be19f83ab2

[Download video (MP4)](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/annotations.mp4?raw=true)

### Live preview & hardware shortcuts

Tap directly on the Android preview and trigger Back, Mute, and Power shortcuts from the sidebar.

https://github.com/user-attachments/assets/db61efd4-ac57-4aea-a773-53d3e682d55c

[Download video (MP4)](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/device-controls.mp4?raw=true)

### Screenshots, screen recording & device files

Save a screenshot, record a clip, and pull a photo from the device via **Capture → Device files**.

https://github.com/user-attachments/assets/5f5cbfc2-01ea-4830-bf78-078bfcf95382

[Download video (MP4)](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/capture-and-files.mp4?raw=true)

## Documentation

- **[Advanced usage & troubleshooting](docs/advanced.md)** — [Annotation controls & shortcuts](docs/advanced.md#annotation-controls), [complete device key map](docs/advanced.md#device-shortcuts), [capture & file transfer details](docs/advanced.md#capture-and-files), manual environment variables, and iPhone fallback modes.
- **[Packaging & release guide (Chinese)](docs/releasing.md)** — How to package, verify, and publish releases.

## License

The original plugin code is available under the [MIT License](LICENSE). See the [third-party notices](THIRD_PARTY_NOTICES.md) for upstream licenses and sources.

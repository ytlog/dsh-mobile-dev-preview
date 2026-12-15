# 移动设备预览（Mobile Dev Preview）

[English](README.md) · 简体中文

**在 DeepSeek Harness 会话旁实时看手机、标界面、发截图。**  
移动设备预览会在 DeepSeek Harness 右侧栏直接展示 Android 手机/模拟器、iPhone、iOS 模拟器或 HarmonyOS 设备的画面。看到界面问题时，只需随手框选或点击控件、写下修改意见，就能把带编号的标注截图和文字引用一键加入对话草稿。

从此告别「手机截图 → 传到电脑 → 费劲描述“右下角那个按钮”」的繁琐流程。

![DeepSeek Harness 右侧栏的 Android 屏幕标注效果，以及对话草稿中同步关联的编号截图与备注引用](assets/screenshots/android-annotation-light.png)

## 核心功能

- **所见即所得的屏幕标注** —— 冻结当前画面后，在 Android、iOS 模拟器（配合 AXe）和 HarmonyOS 上可直接点击吸附 UI 控件（自动附带控件类型和资源 ID），也支持手动拉框或打点标记。右侧栏标注、草稿文字引用与编号截图三方双向同步，删掉任意一项，其余两项会自动清理。
- **实时预览与直接操控** —— 在右侧栏随时切换多台已连接设备。对于受支持的 Android、iOS 和 HarmonyOS 连接，可直接在电脑上点按、实时跟手拖动、滚轮滚动、粘贴文本，并使用返回、主屏、音量、静音、电源、锁屏等硬件快捷键。
- **截图、录屏与文件获取** —— 通过 **采集** 菜单随时保存高清 PNG 截图或录制最长 5 分钟的设备视频；还支持直接浏览并下载设备文件（单文件最大 32 MiB），Android 端更可一键唤起相机拍照，再从 **采集 → 设备文件** 取回照片。
- **本地优先，隐私可控** —— 实时画面流仅在本机运行，不会自动上传；只有当你明确点击「加入草稿」时，选中的截图才会作为附件进入会话。

## 支持的设备与能力

| 设备与系统 | 预览与操作 | 屏幕标注 | 采集与文件 |
| --- | --- | --- | --- |
| **Android 真机 / 模拟器**（macOS / Windows / Ubuntu） | 基于 scrcpy 的实时画面；支持点按、滑动、滚轮滚动、文本粘贴与硬件快捷键 | 控件自动吸附、手动框选、打点 | PNG 截图、视频流录屏、唤起相机、浏览共享存储 |
| **iOS 模拟器**（macOS） | 基于 CoreSimulator + VideoToolbox 的 60fps 硬件 H.264 实时流（免录屏权限）；支持原生输入的运行时可直接使用跟手拖动、点按、滚轮滚动、文本输入与 Home/锁屏键 | 安装 AXe 后支持控件自动吸附；支持手动框选、打点 | PNG 截图、视频流录屏、浏览模拟器媒体目录 |
| **iPhone 兼容预览（含 iOS 18.6）** | USB 连续画面，支持可用的触控服务或运行中的 [WebDriverAgent](docs/advanced.zh-CN.md) | 手动框选、打点 | 截图、录屏 |
| **iPhone 真机，iOS 27+**（USB，macOS / Windows / Ubuntu） | 基于 CoreDevice 的 HEVC 实时画面（支持 FFmpeg H.264 兼容回退）；支持点按、滑动、滚轮滚动、实体键盘及部分快捷键 | 手动框选、打点 | PNG 截图、视频流录屏、浏览 USB 媒体目录 |
| **HarmonyOS 真机 / 模拟器**（macOS / Windows / Ubuntu） | 基于 `hdc fport` + `uitest_agent` 的实时推流与长连接 RPC 控屏（支持 `snapshot_display` 自动降级）；支持实时跟手拖动、点按、长按、滚轮滚动、文本粘贴与硬件快捷键 | ArkUI 控件自动吸附、手动框选、打点 | PNG 截图、视频流录屏、浏览设备可访问目录 |

冻结 iOS 或鸿蒙画面后，点击 **布局网格** 查看控件边界。插件优先使用与当前画面匹配的控件树（iPhone 兼容预览使用 WDA、模拟器使用 AXe、鸿蒙使用 ArkUI）。没有可用控件树时，会标明按画面估算的边界，按住 Shift 可跳过吸附。未识别到边界时仅显示参考线。

> [!NOTE]
> 如果你使用的是旧版 iPhone、需要 H.264 兼容解码，或希望接入已有的 WebDriverAgent 会话，请参阅[设备配置与备用连接方式](docs/advanced.zh-CN.md#设备配置)。

## 快速开始

> **版本要求** —— 从 DeepSeek Harness（DSH）稳定版开始支持。

### 1. 安装插件

1. 打开 [v0.1.4 发布页](https://github.com/ytlog/dsh-mobile-dev-preview/releases/tag/v0.1.4)，在 **Assets** 中下载 [`dsh-mobile-dev-preview-0.1.4.tgz`](https://github.com/ytlog/dsh-mobile-dev-preview/releases/download/v0.1.4/dsh-mobile-dev-preview-0.1.4.tgz)，保留 `.tgz` 原文件。
2. 在 DeepSeek Harness 桌面端打开 **插件 → 添加插件**。如有提示，选择 **安装第三方插件**。
3. 选择本地文件或路径，选中下载的 `.tgz`，也可以粘贴它的绝对路径。按提示重启 Harness。

习惯用终端安装？请查看[命令行安装说明](docs/advanced.zh-CN.md#命令行安装)。

### 2. 配置环境并连接设备

从会话标题栏或输入框工具栏点击 **设备预览** 打开右侧栏，再点击预览工具栏中的 **环境配置**。插件会自动检测所需依赖，优先复用本机已有的兼容工具，并为缺失项提供一键安装入口。

| 设备类型 | 首次配置步骤 |
| --- | --- |
| **Android（macOS / Windows / Ubuntu）** | 启动 Android 模拟器，或用数据线连接已解锁的手机（需开启 **USB 调试** 并在手机上点击允许授权）。在 **环境配置 → Android** 中补装缺失的 Platform-Tools 和 scrcpy 服务端。 |
| **iOS 模拟器（macOS）** | 在 Xcode 中安装 iOS 模拟器运行时并启动一台模拟器，随后回到 Harness 刷新设备列表。装有 Xcode Command Line Tools（`clang`）时自动启用 60fps 硬件 H.264 推流；支持原生输入的运行时无需额外安装即可操作。**AXe** 用于控件吸附及不支持原生输入时的操作回退。 |
| **iPhone 真机，iOS 27+（macOS / Windows / Ubuntu）** | 用 USB 连接手机，解锁后点击 **信任此电脑** 并开启 **开发者模式**（Ubuntu 需安装并运行 `usbmuxd`）。在 **环境配置 → iPhone** 中点击 **安装 iPhone 工具**，然后点击 **准备 iPhone**。 |
| **HarmonyOS（macOS / Windows / Ubuntu）** | 安装 DevEco Studio 或 Command Line Tools（自动探测内置 `hdc` 及 DevEco 内置 `uitest_agent` 推流组件，Ubuntu/独立 CLI 可通过 `DSH_MOBILE_HARMONY_AGENT` 指定），启动鸿蒙模拟器或通过 USB 连接已开启开发者模式的鸿蒙设备。在 **环境配置 → 鸿蒙** 可核对各项底层能力。 |

在列表中选中设备，点击 **连接手机** 即可开始预览。Windows 用户可在环境配置中点击 **打开驱动更新** 或 **打开 Apple Devices 安装页**。仍无法识别设备时，请查看[设备配置与排查](docs/advanced.zh-CN.md#设备配置)。

### 3. 发送你的第一条屏幕标注

1. 在手机上切到想讨论的页面，点击预览栏中的 **标注** 冻结当前画面。
2. **选中问题区域**：按住鼠标拖动框选；在 Android 上，等布局加载完成后也可直接悬停并点击吸附到具体控件。
3. **写下修改意见**：在弹出的浮窗中输入说明，点击 **加入草稿**。

确认对话输入框中已出现带编号的 PNG 截图和备注引用后，选择支持图片理解的模型发送即可。

## 演示视频

### 屏幕标注与草稿联动

演示在 Android 上自动吸附控件、在 iOS 模拟器上手动框选，将备注和编号截图加入草稿，以及删除任意一侧时的同步移除效果。

https://github.com/user-attachments/assets/b62e1a26-1f49-473c-b846-44be19f83ab2

[下载演示视频（MP4）](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/annotations.mp4?raw=true)

### 实时预览与硬件快捷键

演示在右侧栏中直接点按操作 Android 画面，并调用返回、静音、电源等硬件快捷键。

https://github.com/user-attachments/assets/db61efd4-ac57-4aea-a773-53d3e682d55c

[下载演示视频（MP4）](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/device-controls.mp4?raw=true)

### 截图、录屏与设备文件获取

演示保存截图、录制屏幕，以及拍照后通过 **采集 → 设备文件** 下载照片到电脑的完整流程。

https://github.com/user-attachments/assets/5f5cbfc2-01ea-4830-bf78-078bfcf95382

[下载演示视频（MP4）](https://github.com/ytlog/dsh-mobile-dev-preview/blob/main/assets/videos/capture-and-files.mp4?raw=true)

## 更多文档

- **[高级用法与排查](docs/advanced.zh-CN.md)** —— 包含[标注进阶操作](docs/advanced.zh-CN.md#标注操作)、[完整设备快捷键列表](docs/advanced.zh-CN.md#设备快捷键)、[采集与文件传输说明](docs/advanced.zh-CN.md#采集与文件)、环境变量手动配置及 iPhone 备用连接方案。
- **[打包与发版指南](docs/releasing.md)** —— 面向维护者的构建、校验与发布流程。

## 许可证

插件自有代码采用 [MIT 许可证](LICENSE)。依赖的许可证和来源见[第三方许可说明](THIRD_PARTY_NOTICES.md)。

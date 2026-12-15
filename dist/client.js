window.__ModuleLoader__.load({ id: "dsh-mobile-dev-preview", factory(require) {
const module = { exports: {} }; const exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react7 = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives5 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/device-commands.js
var shortcuts = {
  Back: { label: "\u8FD4\u56DE", code: "KeyB", hint: "B" },
  Home: { label: "\u4E3B\u5C4F\u5E55", code: "KeyH", hint: "H" },
  Menu: { label: "\u83DC\u5355", code: "KeyM", hint: "M" },
  RecentApps: { label: "\u6700\u8FD1\u4EFB\u52A1", code: "KeyS", hint: "S" },
  VolumeDown: { label: "\u964D\u4F4E\u97F3\u91CF", code: "ArrowDown", hint: "\u2193" },
  VolumeUp: { label: "\u63D0\u9AD8\u97F3\u91CF", code: "ArrowUp", hint: "\u2191" },
  VolumeMute: { label: "\u5207\u6362\u9759\u97F3", code: "KeyV", hint: "V" },
  Power: { label: "\u7535\u6E90\u952E\uFF08\u77ED\u6309\uFF09", code: "KeyP", hint: "P" },
  Lock: { label: "\u9501\u5C4F", code: "KeyL", hint: "L" }
};
var deviceCommand = (key) => shortcuts[key];
var androidButtons = Object.freeze({
  Back: 4,
  Home: 3,
  Menu: 82,
  RecentApps: 187,
  VolumeDown: 25,
  VolumeUp: 24,
  VolumeMute: 164,
  Power: 26,
  Lock: 223
});
var iphoneButtons = Object.freeze({
  Home: "home",
  VolumeDown: "volume-down",
  VolumeUp: "volume-up",
  Lock: "lock"
});
var wdaButtons = Object.freeze({ Home: "home", VolumeDown: "volumedown", VolumeUp: "volumeup" });
var simulatorButtons = Object.freeze({ Home: "home", Lock: "lock" });
var harmonyButtons = Object.freeze({
  Back: "Back",
  Home: "Home",
  VolumeDown: "17",
  VolumeUp: "16",
  VolumeMute: "22",
  Power: "Power"
});
function shortcutKey(event, buttons) {
  if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return void 0;
  return buttons.find((key) => shortcuts[key]?.code === event.code);
}

// src/client/annotation-popup.jsx
var import_react2 = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/icons.jsx
var import_react = __toESM(require("react"), 1);
function Icon({ size = 16, className, children }) {
  return /* @__PURE__ */ import_react.default.createElement(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      className,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.75",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    },
    children
  );
}
function BackIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M19 12H5m6-6-6 6 6 6" }));
}
function ChevronDownIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m6 9 6 6 6-6" }));
}
function ChevronLeftIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m15 6-6 6 6 6" }));
}
function CloseIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m6 6 12 12M18 6 6 18" }));
}
function CopyIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("rect", { x: "8", y: "8", width: "12", height: "12", rx: "2" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" }));
}
function DownloadIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M12 3v12m-4-4 4 4 4-4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" }));
}
function EditIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M5 15 15.8 4.2a2.8 2.8 0 0 1 4 4L9 19l-5 1 1-5Zm9-9 4 4" }));
}
function EllipsisIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M5 12h.1m6.9 0h.1m6.9 0h.1", strokeWidth: "2.8" }));
}
function FileIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M8.5 12.5h7m-7 4h5" }));
}
function FolderOpenIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M3 18V6a2 2 0 0 1 2-2h4l2.5 3H18a2 2 0 0 1 2 2v1M3.2 17.8l2.4-6.4A2 2 0 0 1 7.5 10h12.4a1.5 1.5 0 0 1 1.4 2l-2 5.6a2 2 0 0 1-1.9 1.4h-13a1.3 1.3 0 0 1-1.2-1.2Z" }));
}
function HomeIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M3 10.5 12 3l9 7.5M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" }));
}
function LayersIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" }));
}
function MenuIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 7h16M4 12h16M4 17h16" }));
}
function RecentAppsIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("rect", { x: "5", y: "5", width: "14", height: "14", rx: "2.5" }));
}
function RefreshIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M20 4v5h-5m5 0A8 8 0 0 0 5.1 7.5M4 20v-5h5m-5 0a8 8 0 0 0 14.9 1.5" }));
}
function ScreenshotIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 4H6a2 2 0 0 0-2 2v2m12-4h2a2 2 0 0 1 2 2v2M4 16v2a2 2 0 0 0 2 2h2m12-4v2a2 2 0 0 1-2 2h-2" }), /* @__PURE__ */ import_react.default.createElement("rect", { x: "8", y: "8.5", width: "8", height: "7", rx: "1" }));
}
function SettingsIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m10 3-.6 2.5-2 .9-2.3-.9-2 3.5L5 10.7v2.6l-1.9 1.7 2 3.5 2.3-.9 2 .9.6 2.5h4l.6-2.5 2-.9 2.3.9 2-3.5-1.9-1.7v-2.6l1.9-1.7-2-3.5-2.3.9-2-.9L14 3h-4Z" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "12", cy: "12", r: "3" }));
}
function StopIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("rect", { x: "5", y: "5", width: "14", height: "14", rx: "2", fill: "currentColor", stroke: "none" }));
}
function TrashIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12m-8 4v5m4-5v5" }));
}
function WarningIcon(props) {
  return /* @__PURE__ */ import_react.default.createElement(Icon, { ...props }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m10.4 4.5-7.7 13A1.7 1.7 0 0 0 4.2 20h15.6a1.7 1.7 0 0 0 1.5-2.5l-7.7-13a1.8 1.8 0 0 0-3.2 0ZM12 9v4m0 3h.01" }));
}

// src/client/geometry.js
var clamp = (value) => Math.max(0, Math.min(1, value));
function pointOnFrame(x, y, rect, width, height, keepOutside = false) {
  if (!rect.width || !rect.height || !width || !height) return null;
  const scale = Math.min(rect.width / width, rect.height / height);
  const renderedWidth = width * scale;
  const renderedHeight = height * scale;
  const px = (x - rect.left - (rect.width - renderedWidth) / 2) / renderedWidth;
  const py = (y - rect.top - (rect.height - renderedHeight) / 2) / renderedHeight;
  if (!keepOutside && (px < 0 || px > 1 || py < 0 || py > 1)) return null;
  return { x: clamp(px), y: clamp(py) };
}
function unrotate(point, rotation) {
  switch ((rotation + 360) % 360) {
    case 90:
      return { x: point.y, y: 1 - point.x };
    case 180:
      return { x: 1 - point.x, y: 1 - point.y };
    case 270:
      return { x: 1 - point.y, y: point.x };
    default:
      return point;
  }
}
function notePosition(frame, container, mark, popover, gap = 8) {
  const x = frame.left - container.left + (mark.start.x + mark.end.x) * frame.width / 2;
  const top = frame.top - container.top + Math.min(mark.start.y, mark.end.y) * frame.height;
  const bottom = frame.top - container.top + Math.max(mark.start.y, mark.end.y) * frame.height;
  const before = top - popover.height - gap;
  const after = bottom + gap;
  const below = after + popover.height + gap <= container.height || before < gap && container.height - after >= top;
  return {
    left: Math.max(gap, Math.min(x - popover.width / 2, container.width - popover.width - gap)),
    top: Math.max(gap, Math.min(below ? after : before, container.height - popover.height - gap))
  };
}
function prepareCanvas(canvas, { width, height }) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, width, height);
  return context;
}
function bounds(node, width, height) {
  const left = Math.min(node.start.x, node.end.x) * width;
  const top = Math.min(node.start.y, node.end.y) * height;
  return [left, top, Math.abs(node.end.x - node.start.x) * width, Math.abs(node.end.y - node.start.y) * height];
}
function drawLayoutGrid(canvas, frame, nodes, accent) {
  const context = prepareCanvas(canvas, frame);
  const { width, height } = frame;
  context.save();
  context.lineWidth = Math.max(1, Math.min(width, height) / 320);
  context.strokeStyle = accent;
  context.globalAlpha = 0.45;
  context.beginPath();
  if (!nodes.length && width > 0 && height > 0) {
    const step = Math.min(width, height) / 10;
    context.globalAlpha = 0.28;
    for (let x = step; x < width; x += step) context.rect(x, 0, 0, height);
    for (let y = step; y < height; y += step) context.rect(0, y, width, 0);
  }
  for (const node of nodes) context.rect(...bounds(node, width, height));
  context.stroke();
  context.restore();
}
function drawAnnotations(context, { width, height }, annotations, outline) {
  const unit = Math.max(2, Math.min(width, height) / 160);
  const accent = outline.accent || "#3d60d4";
  const marker = "#3150b8";
  function drawOutline(rect, color) {
    context.lineWidth = unit * 1.25;
    context.strokeStyle = "#fff";
    context.strokeRect(...rect);
    context.lineWidth = unit * 0.65;
    context.strokeStyle = color;
    context.strokeRect(...rect);
  }
  context.save();
  if (outline.highlight) drawOutline(bounds(outline.highlight, width, height), accent);
  context.font = "bold " + unit * 3.6 + "px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  annotations.forEach((annotation, index) => {
    const active = outline.activeId != null && annotation.id === outline.activeId;
    const rect = bounds(annotation, width, height);
    const [left, top, w, h] = rect;
    const radius = unit * (active ? 2.9 : 2.55);
    if (w > unit * 2 || h > unit * 2) drawOutline(rect, active ? accent : marker);
    const x = Math.min(width - radius, Math.max(radius, left));
    const y = Math.min(height - radius, Math.max(radius, top));
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fillStyle = active ? accent : marker;
    context.fill();
    context.lineWidth = unit * (active ? 1.25 : 1);
    context.strokeStyle = "#fff";
    context.stroke();
    context.fillStyle = "#fff";
    context.fillText(String(annotation.id ?? index + 1), x, y);
  });
  context.restore();
}
function drawAnnotationOverlay(canvas, frame, annotations, outline) {
  drawAnnotations(prepareCanvas(canvas, frame), frame, annotations, outline);
}
function drawMarkers(canvas, frame, annotations) {
  const context = prepareCanvas(canvas, frame);
  context.drawImage(frame, 0, 0);
  drawAnnotations(context, frame, annotations, {});
}

// src/client/locales.js
var LOCALE_NS = "mobileDevPreview";
var zh = {
  lang: "zh",
  "tab.title": "\u8BBE\u5907\u9884\u89C8",
  "guide.description": "\u8FDE\u63A5\u3001\u64CD\u4F5C\u548C\u6807\u6CE8\u624B\u673A\u753B\u9762",
  "shortcut.openTitle": "\u6253\u5F00\u8BBE\u5907\u9884\u89C8",
  "device.select": "\u9009\u62E9\u624B\u673A",
  "device.disconnected": "\u624B\u673A\u5DF2\u65AD\u5F00",
  "device.background": "{name}\uFF08\u540E\u53F0\u8FD0\u884C\uFF09",
  "device.tail": " \xB7 \u5C3E\u53F7 ",
  "device.tailLabel": "{system} \xB7 \u5C3E\u53F7 {tail}",
  "device.simulatorName": "{name} \u6A21\u62DF\u5668",
  "device.status.connected": "\u5DF2\u8FDE\u63A5",
  "device.status.unauthorized": "\u5F85\u6388\u6743",
  "device.status.offline": "\u79BB\u7EBF",
  "device.status.notReady": "\u672A\u5C31\u7EEA",
  "device.switchWhileMarking": "\u8FD4\u56DE\u9884\u89C8\u540E\u53EF\u5207\u6362\u624B\u673A",
  "activity.frozen": "\u5DF2\u51BB\u7ED3",
  "activity.connecting": "\u8FDE\u63A5\u4E2D",
  "activity.snapshot": "\u622A\u56FE\u9884\u89C8",
  "activity.live": "\u5B9E\u65F6\u9884\u89C8",
  "toolbar.refresh": "\u5237\u65B0",
  "toolbar.setup": "\u73AF\u5883\u914D\u7F6E",
  "toolbar.disconnect": "\u65AD\u5F00",
  "toolbar.disconnectedNotice": "\u5DF2\u65AD\u5F00\u8BBE\u5907",
  "mode.backToPreview": "\u8FD4\u56DE\u9884\u89C8",
  "mode.annotate": "\u6807\u6CE8",
  "mode.annotateAria": "\u6807\u6CE8\u5F53\u524D\u753B\u9762",
  "mode.layoutGrid": "\u5E03\u5C40\u7F51\u683C",
  "mode.refreshSnapshot": "\u66F4\u65B0\u622A\u56FE",
  "buttons.group": "\u8BBE\u5907\u6309\u952E",
  "buttons.hardware": "\u786C\u4EF6\u6309\u952E",
  "key.Back": "\u8FD4\u56DE",
  "key.Home": "\u4E3B\u5C4F\u5E55",
  "key.Menu": "\u83DC\u5355",
  "key.RecentApps": "\u6700\u8FD1\u4EFB\u52A1",
  "key.VolumeDown": "\u964D\u4F4E\u97F3\u91CF",
  "key.VolumeUp": "\u63D0\u9AD8\u97F3\u91CF",
  "key.VolumeMute": "\u5207\u6362\u9759\u97F3",
  "key.Power": "\u7535\u6E90\u952E\uFF08\u77ED\u6309\uFF09",
  "key.Lock": "\u9501\u5C4F",
  "capture.menu": "\u91C7\u96C6",
  "capture.screenshot": "\u4FDD\u5B58\u622A\u56FE\uFF08PNG\uFF09",
  "capture.record": "\u5F00\u59CB\u5F55\u5C4F",
  "capture.camera": "\u6253\u5F00\u76F8\u673A",
  "capture.openingCamera": "\u6B63\u5728\u6253\u5F00\u76F8\u673A\u2026",
  "capture.files": "\u8BBE\u5907\u6587\u4EF6",
  "capture.closeFiles": "\u5173\u95ED\u8BBE\u5907\u6587\u4EF6",
  "capture.stopRecordingAria": "\u505C\u6B62\u5F55\u5C4F",
  "capture.stopRecordingTitle": "\u505C\u6B62\u5E76\u4FDD\u5B58\u5F55\u5C4F",
  "capture.saving": "\u6B63\u5728\u4FDD\u5B58\u2026",
  "capture.recording": "\u5F55\u5236\u4E2D {elapsed}",
  "capture.screenshotSaved": "\u622A\u56FE\u5DF2\u4FDD\u5B58",
  "capture.recordingSaved": "\u5F55\u5C4F\u5DF2\u4FDD\u5B58",
  "stage.connecting": "\u6B63\u5728\u8FDE\u63A5\u624B\u673A",
  "stage.readyTitle": "\u9884\u89C8\u624B\u673A\u753B\u9762",
  "stage.emptyTitle": "\u5C1A\u672A\u68C0\u6D4B\u5230\u624B\u673A",
  "stage.waitingFrame": "\u6B63\u5728\u7B49\u5F85\u753B\u9762\u2026",
  "stage.connectAria": "\u8FDE\u63A5",
  "stage.connect": "\u8FDE\u63A5\u624B\u673A",
  "stage.iphoneCompat": "\u517C\u5BB9\u9884\u89C8",
  "stage.iphoneRefresh": "\u5F53\u524D\u4E3A\u81EA\u52A8\u622A\u56FE\uFF0C\u53EA\u80FD\u67E5\u770B\u3002\u8BF7\u5728\u73AF\u5883\u914D\u7F6E\u4E2D\u51C6\u5907 iPhone\uFF0C\u6216\u8FDE\u63A5\u5DF2\u6709\u7684 WDA \u4F1A\u8BDD\u4EE5\u63A7\u5236\u624B\u673A\u3002",
  "stage.controlProbe": "\u6B63\u5728\u68C0\u6D4B iPhone \u89E6\u63A7\u670D\u52A1\u2026",
  "stage.iphoneView": "\u5F53\u524D\u4EC5\u53EF\u89C2\u770B\u3002\u624B\u673A\u672A\u63D0\u4F9B\u53EF\u7528\u7684\u89E6\u63A7\u670D\u52A1\uFF0C\u8BF7\u542F\u52A8 WebDriverAgent \u4F1A\u8BDD\u540E\u91CD\u65B0\u8FDE\u63A5\u3002",
  "stage.snapshotOnly": "\u4EC5\u622A\u56FE",
  "stage.emptyHint": "\u8BF7\u8FDE\u63A5\u5E76\u6388\u6743\u624B\u673A\uFF0C\u6216\u542F\u52A8\u672C\u673A\u6A21\u62DF\u5668",
  "stage.surfaceAria": "\u624B\u673A\u753B\u9762",
  "stage.surfaceInteractive": "\u70B9\u51FB\u6216\u62D6\u52A8\u753B\u9762\u53EF\u64CD\u4F5C\u624B\u673A",
  "layout.loading": "\u6B63\u5728\u8BFB\u53D6\u5E03\u5C40\uFF0C\u53EF\u4EE5\u5148\u62D6\u52A8\u6846\u9009",
  "layout.hintSnap": "\u70B9\u51FB\u5438\u9644 \xB7 Option / Alt \u9009\u7236\u7EA7 \xB7 \u62D6\u52A8\u6846\u9009",
  "layout.hintManual": "\u70B9\u51FB\u6253\u70B9\u6216\u62D6\u52A8\u6846\u9009",
  "layout.frameChanged": "\u8BFB\u53D6\u65F6\u753B\u9762\u6709\u53D8\u5316\u3002\u53EF\u624B\u52A8\u6846\u9009\uFF0C\u6216\u8FD4\u56DE\u9884\u89C8\u540E\u518D\u51BB\u7ED3\u4E00\u6B21\u3002",
  "layout.empty": "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u5438\u9644\u7684\u5143\u7D20\uFF0C\u53EF\u624B\u52A8\u6846\u9009\u3002",
  "layout.fallbackManual": "{message} \u53EF\u4EE5\u624B\u52A8\u6846\u9009\u3002",
  "layout.invalidXml": "Android \u5E03\u5C40\u683C\u5F0F\u65E0\u6548\u3002",
  "layout.invalidHarmony": "\u9E3F\u8499\u5E03\u5C40\u683C\u5F0F\u65E0\u6548\u3002",
  "layout.invalidIos": "iPhone \u5E03\u5C40\u683C\u5F0F\u65E0\u6548\u3002",
  "layout.region": "\u4F30\u7B97\u533A\u57DF",
  "layout.estimated": "\u6309\u753B\u9762\u4F30\u7B97\u8FB9\u754C \xB7 \u70B9\u51FB\u5438\u9644 \xB7 \u6309\u4F4F Shift \u624B\u52A8\u6807\u6CE8",
  "layout.guides": "\u672A\u8BC6\u522B\u5230\u63A7\u4EF6\u8FB9\u754C\uFF0C\u663E\u793A\u53C2\u8003\u7F51\u683C\uFF0C\u53EF\u624B\u52A8\u6807\u6CE8\u3002",
  "layout.invalidIosSimulator": "iOS \u6A21\u62DF\u5668\u5E03\u5C40\u683C\u5F0F\u65E0\u6548\u3002",
  "popup.aria": "\u6807\u6CE8 {id} \u5907\u6CE8",
  "popup.defaultTitle": "\u5C4F\u5E55\u6807\u6CE8",
  "popup.cancel": "\u53D6\u6D88\u6807\u6CE8",
  "popup.noteAria": "\u6807\u6CE8\u5907\u6CE8",
  "popup.placeholder": "\u6DFB\u52A0\u5907\u6CE8\uFF08\u53EF\u9009\uFF09",
  "popup.adding": "\u6B63\u5728\u52A0\u5165\u2026",
  "popup.addToDraft": "\u52A0\u5165\u8349\u7A3F",
  "inspector.aria": "\u6807\u6CE8\u5217\u8868",
  "inspector.title": "\u6807\u6CE8",
  "inspector.countAria": "{count} \u6761\u6807\u6CE8",
  "inspector.selectAria": "\u9009\u4E2D\u6807\u6CE8 {id}",
  "inspector.manualLabel": "\u624B\u52A8\u6807\u6CE8",
  "inspector.removeAria": "\u79FB\u9664\u6807\u6CE8 {id}",
  "inspector.empty": "\u5728\u753B\u9762\u4E0A\u9009\u4E2D\u4E00\u4E2A\u533A\u57DF\uFF0C\u6DFB\u52A0\u5907\u6CE8",
  "inspector.exportPng": "\u5BFC\u51FA PNG",
  "inspector.copyNotes": "\u590D\u5236\u6CE8\u91CA",
  "inspector.copied": "\u5DF2\u590D\u5236\u6CE8\u91CA",
  "inspector.addedToDraft": "\u6807\u6CE8\u5F15\u7528\u548C\u622A\u56FE\u5DF2\u52A0\u5165\u8349\u7A3F",
  "textbar.inputAria": "\u8F93\u5165\u5230\u8BBE\u5907",
  "textbar.placeholder": "\u5411\u5F53\u524D\u8F93\u5165\u6846\u7C98\u8D34\u6587\u5B57",
  "textbar.send": "\u53D1\u9001\u6587\u5B57",
  "draft.heading": "\u8BBE\u5907 UI \u8C03\u8BD5 \xB7 {device}",
  "draft.noNote": "\u65E0\u5907\u6CE8",
  "draft.elementLine": "   \u5143\u7D20 {element}",
  "draft.emptyNotes": "\u8BF7\u67E5\u770B\u8FD9\u5F20\u8BBE\u5907\u622A\u56FE\u3002",
  "draft.label": "\u5C4F\u5E55\u6807\u6CE8 #{id}",
  "draft.defaultBody": "\u8BF7\u67E5\u770B\u622A\u56FE\u4E2D\u6807\u51FA\u7684\u533A\u57DF\u3002",
  "draft.screenshotLine": "\u622A\u56FE\uFF1A{filename}",
  "draft.elementPrefix": "\u5143\u7D20\uFF1A{element}",
  "draft.composerUnavailable": "\u5F53\u524D\u8F93\u5165\u6846\u4E0D\u53EF\u7528\u3002\u8BF7\u8FD4\u56DE\u804A\u5929\u89C6\u56FE\uFF0C\u6216\u5BFC\u51FA\u622A\u56FE\u548C\u590D\u5236\u6CE8\u91CA\u3002",
  "draft.submitting": "\u5BF9\u8BDD\u8349\u7A3F\u6B63\u5728\u63D0\u4EA4\u3002\u6807\u6CE8\u5DF2\u4FDD\u7559\uFF0C\u53EF\u4EE5\u7A0D\u540E\u91CD\u8BD5\u3002",
  "draft.insertFailed": "\u8349\u7A3F\u6682\u65F6\u65E0\u6CD5\u63D2\u5165\u5F15\u7528\u3002\u6807\u6CE8\u5DF2\u4FDD\u7559\uFF0C\u53EF\u4EE5\u7A0D\u540E\u91CD\u8BD5\u3002",
  "draft.returnToSession": "\u8BF7\u56DE\u5230\u539F\u4F1A\u8BDD\u540E\u518D\u52A0\u5165\u8349\u7A3F\u3002",
  "draft.removeNoComposer": "\u8BF7\u6253\u5F00\u539F\u4F1A\u8BDD\u7684\u8F93\u5165\u6846\u540E\u518D\u79FB\u9664\u6807\u6CE8\u3002",
  "draft.removeSubmitting": "\u8349\u7A3F\u6B63\u5728\u63D0\u4EA4\uFF0C\u8BF7\u7A0D\u540E\u518D\u79FB\u9664\u6807\u6CE8\u3002",
  "draft.removeNotFound": "\u6682\u65F6\u627E\u4E0D\u5230\u8FD9\u6761\u6807\u6CE8\u5F15\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
  "files.aria": "\u8BBE\u5907\u6587\u4EF6",
  "files.up": "\u4E0A\u4E00\u7EA7",
  "files.refresh": "\u5237\u65B0\u6587\u4EF6",
  "files.close": "\u5173\u95ED\u8BBE\u5907\u6587\u4EF6",
  "files.downloading": "\u6B63\u5728\u4E0B\u8F7D {name}",
  "files.loading": "\u6B63\u5728\u8BFB\u53D6\u6587\u4EF6\u2026",
  "files.downloaded": "\u5DF2\u4E0B\u8F7D {name}",
  "files.downloadFailed": "\u6587\u4EF6\u4E0B\u8F7D\u5931\u8D25\u3002",
  "files.listAria": "\u5F53\u524D\u76EE\u5F55",
  "files.downloadAria": "\u4E0B\u8F7D {name}",
  "files.downloadTitle": "\u4E0B\u8F7D",
  "files.tooLargeTitle": "\u5355\u4E2A\u6587\u4EF6\u6700\u591A\u53EF\u4E0B\u8F7D {limit}",
  "files.empty": "\u6B64\u76EE\u5F55\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u6587\u4EF6\u6216\u5B50\u76EE\u5F55",
  "files.truncated": "\u76EE\u5F55\u8F83\u5927\uFF0C\u5DF2\u663E\u793A\u524D {count} \u9879",
  "files.root.shared": "\u5171\u4EAB\u5B58\u50A8",
  "files.root.simulator": "\u6A21\u62DF\u5668\u5A92\u4F53",
  "files.root.iphone": "iPhone \u5A92\u4F53",
  "files.root.harmony": "\u9E3F\u8499\u6587\u4EF6",
  "setup.title": "\u73AF\u5883\u914D\u7F6E",
  "setup.recheck": "\u91CD\u65B0\u68C0\u67E5",
  "setup.close": "\u5173\u95ED\u73AF\u5883\u914D\u7F6E",
  "setup.platformAria": "\u8BBE\u5907\u5E73\u53F0",
  "setup.installingAndroid": "\u6B63\u5728\u5B89\u88C5 Android \u5DE5\u5177\u2026",
  "setup.installingIos": "\u6B63\u5728\u5B89\u88C5 iPhone \u5DE5\u5177\u2026",
  "setup.installingGoIos": "\u6B63\u5728\u5B89\u88C5 go-ios\u2026",
  "setup.installingFfmpeg": "\u6B63\u5728\u5B89\u88C5 FFmpeg\u2026",
  "setup.installingAxe": "\u6B63\u5728\u5B89\u88C5 AXe\u2026",
  "setup.preparingIphone": "\u6B63\u5728\u51C6\u5907 iPhone\u2026",
  "setup.openingPage": "\u6B63\u5728\u6253\u5F00\u7CFB\u7EDF\u9875\u9762\u2026",
  "setup.checking": "\u6B63\u5728\u68C0\u67E5\u73AF\u5883\u2026",
  "setup.status.managed": "\u5DF2\u5B89\u88C5",
  "setup.status.existing": "\u5DF2\u5C31\u7EEA",
  "setup.status.outdated": "\u9700\u8981\u66F4\u65B0",
  "setup.status.missing": "\u672A\u5B89\u88C5",
  "setup.status.optional": "\u53EF\u9009",
  "setup.status.pending": "\u5F85\u8FDE\u63A5\u8BBE\u5907",
  "setup.status.unavailable": "\u4E0D\u652F\u6301",
  "setup.status.unauthorized": "\u5F85\u6388\u6743",
  "setup.status.offline": "\u79BB\u7EBF",
  "setup.scrcpyServer": "scrcpy \u670D\u52A1\u7AEF",
  "setup.iosTools": "iPhone \u9884\u89C8\u5DE5\u5177",
  "setup.goIos": "go-ios\uFF08\u65E7\u7248 iPhone \u622A\u56FE\uFF09",
  "setup.ffmpeg": "FFmpeg\uFF08H.264 \u517C\u5BB9\uFF09",
  "setup.axe": "AXe\uFF08iOS \u6A21\u62DF\u5668\u89E6\u63A7\u4E0E\u63A7\u4EF6\u6811\uFF09",
  "setup.simulatorTab": "iOS \u6A21\u62DF\u5668",
  "setup.simulatorSimctl": "Xcode / simctl",
  "setup.simulatorDevice": "\u6A21\u62DF\u5668\u8FDE\u63A5",
  "setup.simulatorStream": "\u5B9E\u65F6\u89C6\u9891\u6D41\uFF08CoreSimulator H.264\uFF09",
  "setup.simulatorAxe": "AXe \u4EA4\u4E92\u5DE5\u5177",
  "setup.simulatorSnapshot": "\u753B\u9762\u622A\u5C4F\uFF08simctl io screenshot\uFF09",
  "setup.simulatorInput": "\u89E6\u63A7\u4E0E\u6309\u952E",
  "setup.simulatorLayout": "\u63A7\u4EF6\u6811\u5438\u9644\uFF08axe describe-ui\uFF09",
  "setup.simulatorFiles": "\u6A21\u62DF\u5668\u5A92\u4F53\u6587\u4EF6\uFF08simctl Media\uFF09",
  "setup.chooseSimulator": "\u9009\u62E9 iOS \u6A21\u62DF\u5668",
  "setup.simulatorMissingSimctl": "\u8BF7\u5148\u5728 Mac \u4E0A\u5B89\u88C5 Xcode \u53CA\u547D\u4EE4\u884C\u5DE5\u5177\uFF08xcode-select\uFF09\u3002",
  "setup.simulatorBootHint": "\u8BF7\u5728 Xcode \u6216 Simulator \u4E2D\u542F\u52A8\u4E00\u53F0 iOS \u6A21\u62DF\u5668\uFF0C\u7136\u540E\u70B9\u51FB\u300C\u91CD\u65B0\u68C0\u67E5\u300D\u3002",
  "setup.simulatorInstallAxeHint": "\u5DF2\u68C0\u6D4B\u5230 {device}\uFF08\u53EF\u622A\u56FE\u9884\u89C8\uFF09\u3002\u70B9\u51FB\u300C\u5B89\u88C5 AXe\u300D\u53EF\u5F00\u542F\u89E6\u63A7\u3001\u6309\u952E\u3001\u6587\u672C\u8F93\u5165\u4E0E\u63A7\u4EF6\u81EA\u52A8\u5438\u9644\u3002",
  "setup.simulatorNative": "\u5DF2\u542F\u7528 {device} \u7684\u539F\u751F\u89E6\u63A7\u4E0E\u6309\u952E\u3002\u5B89\u88C5 AXe \u53EF\u989D\u5916\u542F\u7528\u63A7\u4EF6\u81EA\u52A8\u5438\u9644\u3002",
  "setup.simulatorDetected": "\u5DF2\u68C0\u6D4B\u6A21\u62DF\u5668\uFF1A{device}",
  "setup.harmonyTab": "\u9E3F\u8499",
  "setup.harmonyHdc": "HarmonyOS HDC",
  "setup.harmonyDevice": "\u8BBE\u5907\u8FDE\u63A5",
  "setup.harmonySnapshot": "\u753B\u9762\u622A\u5C4F\uFF08snapshot_display\uFF09",
  "setup.harmonySnapshotMethod": "\u753B\u9762\u622A\u5C4F\uFF08{method}\uFF09",
  "setup.harmonyUiInput": "\u89E6\u63A7\u4E0E\u6309\u952E\uFF08uitest uiInput\uFF09",
  "setup.harmonyDumpLayout": "\u63A7\u4EF6\u6811\u5438\u9644\uFF08uitest dumpLayout\uFF09",
  "setup.harmonyFiles": "\u6587\u4EF6\u8BFB\u53D6\uFF08hdc file recv\uFF09",
  "setup.harmonyStream": "\u5B9E\u65F6\u89C6\u9891\u6D41\uFF08uitest_agent\uFF09",
  "setup.harmonyFport": "\u7AEF\u53E3\u8F6C\u53D1\uFF08hdc fport\uFF09",
  "setup.chooseHarmony": "\u9009\u62E9\u9E3F\u8499\u8BBE\u5907",
  "setup.harmonyMissingHdc": "\u8BF7\u5B89\u88C5 DevEco Studio \u6216 Command Line Tools\uFF0C\u6216\u901A\u8FC7 DSH_MOBILE_HDC \u6307\u5B9A hdc \u8DEF\u5F84\u3002",
  "setup.harmonyConnectDevice": "\u7528 USB \u8FDE\u63A5\u5DF2\u5F00\u542F\u5F00\u53D1\u8005\u6A21\u5F0F\u7684\u9E3F\u8499\u8BBE\u5907\uFF0C\u6216\u542F\u52A8 DevEco Studio \u6A21\u62DF\u5668\u540E\u70B9\u51FB\u300C\u91CD\u65B0\u68C0\u67E5\u300D\u3002",
  "setup.harmonyUnauthorized": "\u8BF7\u89E3\u9501\u9E3F\u8499\u8BBE\u5907\u5E76\u5728\u5C4F\u5E55\u4E0A\u70B9\u51FB\u300C\u5141\u8BB8 USB \u8C03\u8BD5\u300D\u3002",
  "setup.harmonyOffline": "\u9E3F\u8499\u8BBE\u5907\u79BB\u7EBF\uFF0C\u8BF7\u91CD\u65B0\u63D2\u62D4\u6570\u636E\u7EBF\u6216\u91CD\u542F\u6A21\u62DF\u5668\u540E\u70B9\u51FB\u300C\u91CD\u65B0\u68C0\u67E5\u300D\u3002",
  "setup.harmonyDetected": "\u5DF2\u68C0\u6D4B\u8BBE\u5907\uFF1A{device}",
  "setup.harmonyFilesPath": "\u6587\u4EF6\u76EE\u5F55\uFF1A{path}",
  "setup.installAndroid": "\u5B89\u88C5 Android \u5DE5\u5177",
  "setup.installIos": "\u5B89\u88C5 iPhone \u5DE5\u5177",
  "setup.installGoIos": "\u5B89\u88C5 go-ios",
  "setup.installFfmpeg": "\u5B89\u88C5 FFmpeg",
  "setup.installAxe": "\u5B89\u88C5 AXe",
  "setup.download": "\u4E0B\u8F7D",
  "setup.openDrivers": "\u6253\u5F00\u9A71\u52A8\u66F4\u65B0",
  "setup.oemDrivers": "\u624B\u673A\u5382\u5546\u9A71\u52A8",
  "setup.openAppleDevices": "\u6253\u5F00 Apple Devices \u5B89\u88C5\u9875",
  "setup.androidUsb": "\u5728\u624B\u673A\u4E0A\u5F00\u542F USB \u8C03\u8BD5\u5E76\u70B9\u300C\u5141\u8BB8\u300D\u3002",
  "setup.iosUsb": "\u7528 USB \u8FDE\u63A5\u5E76\u89E3\u9501 iPhone\uFF0C\u7136\u540E\u70B9\u300C\u4FE1\u4EFB\u300D\u3002",
  "setup.iosDeveloperMode": "\u5728 iPhone\u300C\u8BBE\u7F6E \u2192 \u9690\u79C1\u4E0E\u5B89\u5168\u6027\u300D\u6253\u5F00\u5F00\u53D1\u8005\u6A21\u5F0F\u3002",
  "setup.chooseIphone": "\u9009\u62E9 iPhone",
  "setup.prepareIphone": "\u51C6\u5907 iPhone",
  "setup.iphonePrepared": "iPhone \u5DF2\u51C6\u5907\u597D\uFF0C\u53EF\u4EE5\u8FDE\u63A5\u9884\u89C8\u3002",
  "status.connecting": "\u6B63\u5728\u8FDE\u63A5 {name}",
  "status.previewStopped": "\u9884\u89C8\u5DF2\u505C\u6B62",
  "status.connectFailed": "\u8FDE\u63A5\u5931\u8D25",
  "error.serviceStatus": "\u8BBE\u5907\u670D\u52A1\u8FD4\u56DE {status}",
  "error.sessionClosed": "\u9884\u89C8\u8FDE\u63A5\u5DF2\u5173\u95ED\uFF0C\u53EF\u4EE5\u91CD\u65B0\u8FDE\u63A5\u3002",
  "error.videoDisconnected": "\u89C6\u9891\u8FDE\u63A5\u5DF2\u65AD\u5F00\uFF0C\u53EF\u91CD\u65B0\u8FDE\u63A5\u3002",
  "error.exportFailed": "\u65E0\u6CD5\u5BFC\u51FA\u753B\u9762\u3002",
  "error.recordEncodeFailed": "\u5F55\u5C4F\u7F16\u7801\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB\u5F55\u5236\u3002",
  "error.recordEmpty": "\u5F55\u5236\u91CC\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u753B\u9762\u3002",
  "error.inputBacklog": "\u8BBE\u5907\u8F93\u5165\u79EF\u538B\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002",
  "error.scrcpyBadConfig": "scrcpy \u8FD4\u56DE\u4E86\u672A\u8BC6\u522B\u7684 H.264 \u914D\u7F6E\u3002",
  "error.noWebCodecs": "\u5F53\u524D Harness \u8FD0\u884C\u73AF\u5883\u4E0D\u652F\u6301 WebCodecs\u3002",
  "error.scrcpyNotH264": "scrcpy \u672A\u8FD4\u56DE H.264 \u89C6\u9891\u3002",
  "error.androidDecodeFailed": "\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u89E3\u7801\u6765\u81EA Android \u7684 H.264 \u89C6\u9891\u3002",
  "error.hevcUnsupported": "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u8FD9\u4E2A HEVC \u7F16\u7801\u3002",
  "error.iphoneDisconnected": "iPhone \u5DF2\u65AD\u5F00\u3002",
  "error.iphoneNoCodec": "iPhone \u672A\u8FD4\u56DE\u89C6\u9891\u7F16\u7801\u914D\u7F6E\uFF0C\u8BF7\u68C0\u67E5\u5F00\u53D1\u8005\u955C\u50CF\u540E\u91CD\u8FDE\u3002",
  "error.mp4Unsupported": "\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u64AD\u653E\u8F6C\u6362\u540E\u7684 H.264\u3002",
  "error.hevcNeedsFfmpeg": "\u5F53\u524D\u7535\u8111\u65E0\u6CD5\u89E3\u7801 HEVC\u3002\u5B89\u88C5 FFmpeg \u53EF\u4F7F\u7528 H.264\uFF0C\u6216\u6539\u7528\u622A\u56FE\u3002"
};
var en = {
  lang: "en",
  "tab.title": "Device Preview",
  "guide.description": "Connect, control, and annotate mobile screens",
  "shortcut.openTitle": "Open Device Preview",
  "device.select": "Select device",
  "device.disconnected": "Device disconnected",
  "device.background": "{name} (background)",
  "device.tail": " \xB7 #",
  "device.tailLabel": "{system} \xB7 #{tail}",
  "device.simulatorName": "{name} Simulator",
  "device.status.connected": "Connected",
  "device.status.unauthorized": "Unauthorized",
  "device.status.offline": "Offline",
  "device.status.notReady": "Not ready",
  "device.switchWhileMarking": "Return to Preview before switching devices",
  "activity.frozen": "Frozen",
  "activity.connecting": "Connecting",
  "activity.snapshot": "Screenshot",
  "activity.live": "Live",
  "toolbar.refresh": "Refresh",
  "toolbar.setup": "Environment Setup",
  "toolbar.disconnect": "Disconnect",
  "toolbar.disconnectedNotice": "Device disconnected",
  "mode.backToPreview": "Back to Preview",
  "mode.annotate": "Annotate",
  "mode.annotateAria": "Annotate current screen",
  "mode.layoutGrid": "Layout Grid",
  "mode.refreshSnapshot": "Refresh screenshot",
  "buttons.group": "Device buttons",
  "buttons.hardware": "Hardware buttons",
  "key.Back": "Back",
  "key.Home": "Home",
  "key.Menu": "Menu",
  "key.RecentApps": "Recent apps",
  "key.VolumeDown": "Volume down",
  "key.VolumeUp": "Volume up",
  "key.VolumeMute": "Toggle mute",
  "key.Power": "Power (short press)",
  "key.Lock": "Lock screen",
  "capture.menu": "Capture",
  "capture.screenshot": "Save screenshot (PNG)",
  "capture.record": "Start screen recording",
  "capture.camera": "Open camera",
  "capture.openingCamera": "Opening camera\u2026",
  "capture.files": "Device files",
  "capture.closeFiles": "Close device files",
  "capture.stopRecordingAria": "Stop screen recording",
  "capture.stopRecordingTitle": "Stop and save screen recording",
  "capture.saving": "Saving\u2026",
  "capture.recording": "Recording {elapsed}",
  "capture.screenshotSaved": "Screenshot saved",
  "capture.recordingSaved": "Screen recording saved",
  "stage.connecting": "Connecting to device",
  "stage.readyTitle": "Preview mobile screen",
  "stage.emptyTitle": "No devices detected",
  "stage.waitingFrame": "Waiting for screen\u2026",
  "stage.connectAria": "Connect",
  "stage.connect": "Connect",
  "stage.iphoneCompat": "Compatibility preview",
  "stage.iphoneRefresh": "Auto-refreshing screenshots are view-only. Prepare the iPhone in Environment Setup or connect an existing WDA session for control.",
  "stage.controlProbe": "Checking iPhone touch support\u2026",
  "stage.iphoneView": "View only. No touch service is available. Start a WebDriverAgent session and reconnect.",
  "stage.snapshotOnly": "Screenshot only",
  "stage.emptyHint": "Connect and authorize a phone, or start a local emulator or simulator",
  "stage.surfaceAria": "Device screen",
  "stage.surfaceInteractive": "Click or drag on the screen to control the device",
  "layout.loading": "Loading layout \u2014 you can drag a box now",
  "layout.hintSnap": "Click to snap \xB7 Option / Alt for parent \xB7 Drag to select",
  "layout.hintManual": "Click to place a point or drag a box",
  "layout.frameChanged": "The screen changed while reading the layout. Drag a box manually, or return to Preview and freeze again.",
  "layout.empty": "No selectable UI controls on this screen. Drag a box manually.",
  "layout.fallbackManual": "{message} You can still draw a box manually.",
  "layout.invalidXml": "Invalid Android layout format.",
  "layout.invalidHarmony": "Invalid HarmonyOS layout format.",
  "layout.invalidIos": "Invalid iPhone layout format.",
  "layout.region": "Estimated region",
  "layout.estimated": "Estimated bounds \xB7 Click to snap \xB7 Hold Shift for manual marking",
  "layout.guides": "No visible controls detected. Use the reference grid to mark manually.",
  "layout.invalidIosSimulator": "Invalid iOS Simulator layout format.",
  "popup.aria": "Note for annotation {id}",
  "popup.defaultTitle": "Screen Annotation",
  "popup.cancel": "Cancel annotation",
  "popup.noteAria": "Annotation note",
  "popup.placeholder": "Add a note (optional)",
  "popup.adding": "Adding\u2026",
  "popup.addToDraft": "Add to Draft",
  "inspector.aria": "Annotations list",
  "inspector.title": "Annotations",
  "inspector.countAria": "{count} annotations",
  "inspector.selectAria": "Select annotation {id}",
  "inspector.manualLabel": "Manual mark",
  "inspector.removeAria": "Remove annotation {id}",
  "inspector.empty": "Select an area on the screen to add a note",
  "inspector.exportPng": "Export PNG",
  "inspector.copyNotes": "Copy annotations",
  "inspector.copied": "Annotations copied",
  "inspector.addedToDraft": "Annotation reference and screenshot added to draft",
  "textbar.inputAria": "Type into device",
  "textbar.placeholder": "Paste text into the focused input field",
  "textbar.send": "Send text",
  "draft.heading": "Mobile UI Debug \xB7 {device}",
  "draft.noNote": "No note",
  "draft.elementLine": "   Element: {element}",
  "draft.emptyNotes": "Please review this device screenshot.",
  "draft.label": "Screen Annotation #{id}",
  "draft.defaultBody": "Please inspect the marked area in the screenshot.",
  "draft.screenshotLine": "Screenshot: {filename}",
  "draft.elementPrefix": "Element: {element}",
  "draft.composerUnavailable": "Composer is unavailable. Return to the chat view, or export the PNG and copy the annotations.",
  "draft.submitting": "The draft is currently being sent. Your annotation is kept\u2014please retry in a moment.",
  "draft.insertFailed": "Could not insert the quote into the draft right now. Your annotation is kept\u2014please retry.",
  "draft.returnToSession": "Return to the original conversation before adding to the draft.",
  "draft.removeNoComposer": "Open the original conversation composer before removing this annotation.",
  "draft.removeSubmitting": "The draft is currently being sent. Please try removing the annotation in a moment.",
  "draft.removeNotFound": "Could not find this annotation quote right now. Please try again.",
  "files.aria": "Device files",
  "files.up": "Parent folder",
  "files.refresh": "Refresh files",
  "files.close": "Close device files",
  "files.downloading": "Downloading {name}",
  "files.loading": "Loading files\u2026",
  "files.downloaded": "Downloaded {name}",
  "files.downloadFailed": "Failed to download file.",
  "files.listAria": "Current directory",
  "files.downloadAria": "Download {name}",
  "files.downloadTitle": "Download",
  "files.tooLargeTitle": "Maximum downloadable file size is {limit}",
  "files.empty": "No downloadable files or folders in this directory",
  "files.truncated": "Large directory \u2014 showing the first {count} items",
  "files.root.shared": "Shared storage",
  "files.root.simulator": "Simulator Media",
  "files.root.iphone": "iPhone Media",
  "files.root.harmony": "HarmonyOS files",
  "setup.title": "Environment Setup",
  "setup.recheck": "Recheck",
  "setup.close": "Close Environment Setup",
  "setup.platformAria": "Device platform",
  "setup.installingAndroid": "Installing Android tools\u2026",
  "setup.installingIos": "Installing iPhone tools\u2026",
  "setup.installingGoIos": "Installing go-ios\u2026",
  "setup.installingFfmpeg": "Installing FFmpeg\u2026",
  "setup.installingAxe": "Installing AXe\u2026",
  "setup.preparingIphone": "Preparing iPhone\u2026",
  "setup.openingPage": "Opening system page\u2026",
  "setup.checking": "Checking environment\u2026",
  "setup.status.managed": "Installed",
  "setup.status.existing": "Ready",
  "setup.status.outdated": "Update needed",
  "setup.status.missing": "Missing",
  "setup.status.optional": "Optional",
  "setup.status.pending": "Connect device",
  "setup.status.unavailable": "Unavailable",
  "setup.status.unauthorized": "Unauthorized",
  "setup.status.offline": "Offline",
  "setup.scrcpyServer": "scrcpy server",
  "setup.iosTools": "iPhone preview tools",
  "setup.goIos": "go-ios (older iPhone screenshots)",
  "setup.ffmpeg": "FFmpeg (H.264 fallback)",
  "setup.axe": "AXe (iOS Simulator control & layout)",
  "setup.simulatorTab": "iOS Simulator",
  "setup.simulatorSimctl": "Xcode / simctl",
  "setup.simulatorDevice": "Simulator connection",
  "setup.simulatorStream": "Live video stream (CoreSimulator H.264)",
  "setup.simulatorAxe": "AXe interaction CLI",
  "setup.simulatorSnapshot": "Screen capture (simctl io screenshot)",
  "setup.simulatorInput": "Touch & buttons",
  "setup.simulatorLayout": "UI layout tree (axe describe-ui)",
  "setup.simulatorFiles": "Simulator Media (simctl Media)",
  "setup.chooseSimulator": "Select iOS Simulator",
  "setup.simulatorMissingSimctl": "Install Xcode and its command-line tools (xcode-select) on this Mac.",
  "setup.simulatorBootHint": "Boot an iOS Simulator in Xcode or Simulator, then click Recheck.",
  "setup.simulatorInstallAxeHint": "Detected {device} (screenshot preview ready). Click Install AXe to enable touch, keys, text input, and UI control snapping.",
  "setup.simulatorNative": "Native touch and keys are ready on {device}. AXe adds UI control snapping.",
  "setup.simulatorDetected": "Detected simulator: {device}",
  "setup.harmonyTab": "HarmonyOS",
  "setup.harmonyHdc": "HarmonyOS HDC",
  "setup.harmonyDevice": "Device connection",
  "setup.harmonySnapshot": "Screen capture (snapshot_display)",
  "setup.harmonySnapshotMethod": "Screen capture ({method})",
  "setup.harmonyUiInput": "Touch & keys (uitest uiInput)",
  "setup.harmonyDumpLayout": "UI layout tree (uitest dumpLayout)",
  "setup.harmonyFiles": "File access (hdc file recv)",
  "setup.harmonyStream": "Live video stream (uitest_agent)",
  "setup.harmonyFport": "Port forwarding (hdc fport)",
  "setup.chooseHarmony": "Select HarmonyOS device",
  "setup.harmonyMissingHdc": "Install DevEco Studio or Command Line Tools, or set DSH_MOBILE_HDC to your hdc executable.",
  "setup.harmonyConnectDevice": "Connect a HarmonyOS device with Developer Mode enabled over USB, or start a DevEco Studio Emulator, then click Recheck.",
  "setup.harmonyUnauthorized": "Unlock the HarmonyOS device and tap Allow USB debugging.",
  "setup.harmonyOffline": "The HarmonyOS device is offline. Reconnect the cable or restart the emulator, then click Recheck.",
  "setup.harmonyDetected": "Detected device: {device}",
  "setup.harmonyFilesPath": "Files root: {path}",
  "setup.installAndroid": "Install Android tools",
  "setup.installIos": "Install iPhone tools",
  "setup.installGoIos": "Install go-ios",
  "setup.installFfmpeg": "Install FFmpeg",
  "setup.installAxe": "Install AXe",
  "setup.download": "Download",
  "setup.openDrivers": "Open driver updates",
  "setup.oemDrivers": "Phone manufacturer drivers",
  "setup.openAppleDevices": "Get Apple Devices",
  "setup.androidUsb": "Enable USB debugging on the phone and tap Allow.",
  "setup.iosUsb": "Connect and unlock your iPhone over USB, then tap Trust.",
  "setup.iosDeveloperMode": "On the iPhone, turn on Developer Mode in Settings \u2192 Privacy & Security.",
  "setup.chooseIphone": "Select an iPhone",
  "setup.prepareIphone": "Prepare iPhone",
  "setup.iphonePrepared": "iPhone is ready to connect.",
  "status.connecting": "Connecting to {name}",
  "status.previewStopped": "Preview stopped",
  "status.connectFailed": "Connection failed",
  "error.serviceStatus": "Device service returned {status}",
  "error.sessionClosed": "Preview session closed. You can reconnect.",
  "error.videoDisconnected": "Video connection closed. You can reconnect.",
  "error.exportFailed": "Could not export the frame.",
  "error.recordEncodeFailed": "Screen recording encoder failed. Please start recording again.",
  "error.recordEmpty": "No frames were captured in the recording.",
  "error.inputBacklog": "Device input queue backed up. Please reconnect.",
  "error.scrcpyBadConfig": "scrcpy returned an unrecognized H.264 configuration.",
  "error.noWebCodecs": "This Harness runtime does not support WebCodecs.",
  "error.scrcpyNotH264": "scrcpy did not return an H.264 video stream.",
  "error.androidDecodeFailed": "This environment cannot decode the Android H.264 video stream.",
  "error.hevcUnsupported": "This environment does not support this HEVC codec.",
  "error.iphoneDisconnected": "iPhone disconnected.",
  "error.iphoneNoCodec": "iPhone did not return a video codec configuration. Check the developer image and reconnect.",
  "error.mp4Unsupported": "This environment cannot play the transcoded H.264 stream.",
  "error.hevcNeedsFfmpeg": "This computer cannot decode HEVC. Install FFmpeg for H.264 fallback, or use Screenshot only."
};
var HOST_ERROR_EN = Object.freeze({
  "scrcpy \u8FDE\u63A5\u8D85\u65F6\u3002": "scrcpy connection timed out.",
  "scrcpy \u5C1A\u672A\u63A5\u53D7\u8FDE\u63A5\u3002": "scrcpy did not accept the connection yet.",
  "\u8BE5\u6309\u952E\u4E0D\u53D7\u652F\u6301\u3002": "This key is not supported.",
  "\u8BFB\u53D6 Android \u5E03\u5C40\u8D85\u65F6\u6216\u5931\u8D25\u3002": "Reading the Android layout timed out or failed.",
  "\u5F53\u524D\u9875\u9762\u672A\u63D0\u4F9B\u53EF\u8BFB\u53D6\u7684\u7CFB\u7EDF\u5E03\u5C40\u3002": "This screen does not expose a readable system layout.",
  "\u65E0\u6CD5\u53D6\u5F97\u7528\u4E8E\u6838\u5BF9\u5E03\u5C40\u7684 Android \u753B\u9762\u3002": "Could not capture an Android frame to verify the layout.",
  "Android \u672A\u8FD4\u56DE\u53EF\u7528\u4E8E\u6838\u5BF9\u5E03\u5C40\u7684 PNG\u3002": "Android did not return a PNG frame to verify the layout.",
  "\u627E\u4E0D\u5230 Android SDK \u7684 adb\u3002": "Could not find Android SDK adb.",
  "\u627E\u4E0D\u5230 scrcpy 5.0.1 \u670D\u52A1\u7AEF\u3002\u8BF7\u6253\u5F00\u300C\u73AF\u5883\u914D\u7F6E\u300D\u5B89\u88C5\u3002": "Could not find the scrcpy server. Install it from Environment Setup.",
  "ADB \u672A\u8FD4\u56DE\u672C\u5730\u8F6C\u53D1\u7AEF\u53E3\u3002": "ADB did not return a local forwarded port.",
  "scrcpy \u670D\u52A1\u7AEF\u8FDE\u63A5\u5931\u8D25\u3002": "Failed to connect to the scrcpy server.",
  "\u65E0\u6CD5\u6253\u5F00 Android \u76F8\u673A\u3002\u8BF7\u89E3\u9501\u8BBE\u5907\u5E76\u68C0\u67E5\u8BBE\u5907\u4E0A\u7684\u76F8\u673A\u5E94\u7528\u3002": "Could not open the Android camera. Unlock the device and check its camera app.",
  "\u8BBE\u5907\u89E6\u63A7\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002": "Device touch connection closed.",
  "\u8BBE\u5907\u6587\u4EF6\u8DEF\u5F84\u65E0\u6548\u3002": "Invalid device file path.",
  "\u5355\u4E2A\u6587\u4EF6\u6700\u591A\u53EF\u4E0B\u8F7D 32 MiB\u3002": "Maximum downloadable file size is 32 MiB.",
  "\u65E0\u6CD5\u8BFB\u53D6 Android \u6587\u4EF6\u3002\u8BF7\u786E\u8BA4\u8BBE\u5907\u4ECD\u8FDE\u63A5\uFF0C\u5E76\u68C0\u67E5\u8BE5\u8DEF\u5F84\u7684\u8BBF\u95EE\u6743\u9650\u3002": "Could not read Android files. Confirm the device is connected and check path permissions.",
  "\u65E0\u6CD5\u786E\u8BA4 iOS \u6A21\u62DF\u5668\u7684\u5A92\u4F53\u76EE\u5F55\u3002": "Could not verify the iOS Simulator Media directory.",
  "\u65E0\u6CD5\u901A\u8FC7\u94FE\u63A5\u8BFB\u53D6 iOS \u6A21\u62DF\u5668\u6587\u4EF6\u3002": "Cannot read iOS Simulator files through symlinks.",
  "\u53EA\u80FD\u4E0B\u8F7D\u666E\u901A\u6587\u4EF6\u3002": "Only regular files can be downloaded.",
  "\u65E0\u6CD5\u8BFB\u53D6 iPhone \u5A92\u4F53\u76EE\u5F55\u3002\u8BF7\u786E\u8BA4\u5DF2\u89E3\u9501\u8BBE\u5907\u3001\u4FE1\u4EFB\u672C\u673A\uFF0C\u5E76\u9A8C\u8BC1 pymobiledevice3 \u914D\u7F6E\u3002": "Could not read the iPhone Media directory. Unlock the device, trust this computer, and verify pymobiledevice3.",
  "\u9700\u8981 JSON \u8BF7\u6C42\u3002": "JSON request required.",
  "\u8F93\u5165\u6570\u636E\u8FC7\u957F\u3002": "Input payload is too large.",
  "\u89E6\u63A7\u5750\u6807\u65E0\u6548\u3002": "Invalid touch coordinates.",
  "\u65E0\u6CD5\u8BC6\u522B\u8BE5\u8BBE\u5907\u8F93\u5165\u3002": "Unrecognized device input.",
  "\u9700\u8981\u6307\u5B9A\u8BBE\u5907\u3002": "A device must be specified.",
  "\u8BBE\u5907\u5DF2\u65AD\u5F00\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002": "Device disconnected. Please select a device again.",
  "\u8BBE\u5907\u672A\u5C31\u7EEA\uFF0C\u8BF7\u89E3\u9501\u5E76\u68C0\u67E5 USB \u8C03\u8BD5\u6388\u6743\u3002": "Device is not ready. Unlock it and check USB debugging authorization.",
  "\u9884\u89C8\u8BF7\u6C42\u5DF2\u53D6\u6D88\u3002": "Preview request was cancelled.",
  "\u8BE5\u9884\u89C8\u5DF2\u8FDE\u63A5\u89C6\u9891\u6D41\u3002": "A video stream is already attached to this preview.",
  "\u8BBE\u5907\u4EC5\u652F\u6301\u622A\u56FE\u3002": "This device only supports screenshots.",
  "iPhone \u672A\u8FD4\u56DE\u89C6\u9891\u3002\u8BF7\u68C0\u67E5 USB \u8FDE\u63A5\u548C\u5F00\u53D1\u8005\u955C\u50CF\u3002": "iPhone did not return video. Check the USB connection and developer image.",
  "\u8BBE\u5907\u9884\u89C8\u4EC5\u63A5\u53D7\u7ECF\u8FC7\u8BA4\u8BC1\u7684\u672C\u673A Harness \u8BF7\u6C42\u3002": "Device Preview only accepts authenticated local Harness requests.",
  "\u624B\u673A\u6B63\u5728\u53E6\u4E00\u4E2A\u7A97\u53E3\u9884\u89C8\u3002\u70B9\u51FB\u300C\u8FDE\u63A5\u624B\u673A\u300D\u53EF\u5207\u6362\u5230\u8FD9\u91CC\u3002": "This device is currently previewed in another window. Click Connect to move it here.",
  "\u9884\u89C8\u4F1A\u8BDD\u5DF2\u5173\u95ED\u3002": "Preview session closed.",
  "iPhone \u89C6\u9891\u6B63\u5728\u542F\u52A8\uFF0C\u8BF7\u7A0D\u5019\u3002": "iPhone video is starting\u2014please wait.",
  "\u76F8\u673A\u6B63\u5728\u6253\u5F00\u3002": "Camera is already opening.",
  "\u6B63\u5728\u8BFB\u53D6\u8BBE\u5907\u5E03\u5C40\u3002": "Device layout is already loading.",
  "\u5E03\u5C40\u8BFB\u53D6\u5DF2\u53D6\u6D88\u3002": "Layout read was cancelled.",
  "\u6B63\u5728\u5904\u7406\u53E6\u4E00\u4E2A\u6587\u4EF6\u8BF7\u6C42\u3002": "Another file request is already in progress.",
  "\u8BBE\u5907\u8F93\u5165\u7E41\u5FD9\u3002": "Device input is busy.",
  "\u8BE5\u8BBE\u5907\u4E0D\u652F\u6301\u6B64\u64CD\u4F5C\u3002": "This device does not support that action.",
  "\u8BF7\u5728\u300C\u73AF\u5883\u914D\u7F6E\u300D\u4E2D\u5B89\u88C5 iPhone \u9884\u89C8\u5DE5\u5177\u3002": "Install the iPhone preview tools in Environment Setup.",
  "iPhone \u622A\u56FE\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u4FE1\u4EFB\u3001\u5F00\u53D1\u8005\u6A21\u5F0F\u548C\u5F00\u53D1\u8005\u955C\u50CF\u3002": "iPhone screenshot failed. Check trust, Developer Mode, and the developer image.",
  "\u6A21\u62DF\u5668\u8F93\u5165\u670D\u52A1\u5DF2\u65AD\u5F00\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002": "Simulator input disconnected. Reconnect to the simulator.",
  "iPhone \u5F00\u53D1\u8005\u955C\u50CF\u672A\u6302\u8F7D\u3002\u8BF7\u7528 USB \u8FDE\u63A5\u5E76\u89E3\u9501\u624B\u673A\uFF0C\u5728\u300C\u73AF\u5883\u914D\u7F6E\u300D\u4E2D\u70B9\u51FB\u300C\u51C6\u5907 iPhone\u300D\u3002": "The developer image is missing. Connect by USB, unlock your iPhone and click \u201CPrepare iPhone\u201D in Setup.",
  "iPhone \u91C7\u96C6\u670D\u52A1\u542F\u52A8\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u5F00\u53D1\u8005\u6A21\u5F0F\u548C\u5F00\u53D1\u8005\u955C\u50CF\u3002": "Failed to start the iPhone capture service. Check Developer Mode and the developer image.",
  "iPhone \u65E0\u6CD5\u5904\u7406\u6B64\u8F93\u5165\u3002": "The iPhone could not handle that input.",
  "\u89C6\u9891\u6570\u636E\u957F\u5EA6\u65E0\u6548\u3002": "Invalid video packet length.",
  "\u89C6\u9891\u6D41\u63D0\u524D\u5173\u95ED\u3002": "Video stream closed unexpectedly.",
  "iPhone \u89C6\u9891\u5305\u957F\u5EA6\u65E0\u6548\u3002": "Invalid iPhone video packet length.",
  "\u9E3F\u8499\u89C6\u9891\u5E27\u957F\u5EA6\u65E0\u6548\u3002": "Invalid HarmonyOS video frame length.",
  "iPhone HEVC \u914D\u7F6E\u4E0D\u5B8C\u6574\u3002": "Incomplete iPhone HEVC configuration.",
  "iPhone HEVC \u53C2\u6570\u96C6\u635F\u574F\u3002": "Corrupted iPhone HEVC parameter sets.",
  "iPhone HEVC \u89C6\u9891\u5305\u635F\u574F\u3002": "Corrupted iPhone HEVC video packet.",
  "\u4E0B\u8F7D\u6216\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002": "Download or verification failed. Try again.",
  "\u5DE5\u5177\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002": "Installation failed. Try again.",
  "\u5F53\u524D\u7CFB\u7EDF\u4E0D\u652F\u6301\u81EA\u52A8\u5B89\u88C5\u6B64\u5DE5\u5177\u3002": "Automatic installation is unavailable on this system.",
  "\u6B64\u7CFB\u7EDF\u7F3A\u5C11\u53EF\u7528\u7684\u89E3\u5305\u5DE5\u5177\uFF0C\u8BF7\u624B\u52A8\u5B89\u88C5 Android SDK Platform-Tools\u3002": "No supported archive extractor was found on this system. Install Android SDK Platform-Tools manually.",
  "\u65E0\u6CD5\u89E3\u5305 Android SDK Platform-Tools\uFF0C\u8BF7\u6309\u624B\u52A8\u6B65\u9AA4\u5B89\u88C5\u3002": "Could not extract Android SDK Platform-Tools. Follow the manual setup steps.",
  "\u89E3\u5305\u540E\u627E\u4E0D\u5230 adb\u3002": "Could not find adb after extracting.",
  "ADB \u5DF2\u89E3\u5305\uFF0C\u4F46\u65E0\u6CD5\u8FD0\u884C\u3002\u8BF7\u6838\u5BF9\u7CFB\u7EDF\u67B6\u6784\u6216\u6309\u624B\u52A8\u6B65\u9AA4\u914D\u7F6E\u3002": "ADB was extracted but failed to run. Check your system architecture or follow manual setup.",
  "\u8BF7\u5148\u5B89\u88C5 Python 3.12\uFF0C\u518D\u91CD\u8BD5\u3002": "Install Python 3.12 first, then retry.",
  "\u521B\u5EFA iPhone \u5DE5\u5177\u73AF\u5883\u5931\u8D25\u3002\u8BF7\u68C0\u67E5 Python \u548C\u7F51\u7EDC\u8FDE\u63A5\u3002": "Failed to create the iPhone tool environment. Check Python and your network connection.",
  "\u78C1\u76D8\u7A7A\u95F4\u4E0D\u8DB3\uFF0C\u65E0\u6CD5\u5B89\u88C5 iPhone \u5DE5\u5177\u3002": "There is not enough disk space to install the iPhone tools.",
  "iPhone \u5DE5\u5177\u4E0B\u8F7D\u8BC1\u4E66\u9A8C\u8BC1\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7CFB\u7EDF\u8BC1\u4E66\u6216\u4EE3\u7406\u8BBE\u7F6E\u3002": "Certificate verification failed. Check system certificates or proxy settings.",
  "iPhone \u5DE5\u5177\u542F\u52A8\u6216\u7248\u672C\u9A8C\u8BC1\u5931\u8D25\u3002\u8BF7\u68C0\u67E5 Python 3.12 \u73AF\u5883\u3002": "The iPhone tools failed to start or verify their version. Check the Python 3.12 environment.",
  "iPhone \u5DE5\u5177\u5B89\u88C5\u8D85\u65F6\u3002\u5DF2\u4FDD\u7559\u4E0B\u8F7D\u7F13\u5B58\uFF0C\u8BF7\u91CD\u8BD5\u3002": "Installation timed out. Retry to reuse cached downloads.",
  "iPhone \u5DE5\u5177\u4F9D\u8D56\u4E0E\u5F53\u524D Python \u6216\u7CFB\u7EDF\u4E0D\u517C\u5BB9\uFF0C\u8BF7\u4F7F\u7528 Python 3.12\u3002": "The iPhone dependencies are incompatible with this Python or OS. Try Python 3.12.",
  "\u65E0\u6CD5\u4E0B\u8F7D iPhone \u5DE5\u5177\u4F9D\u8D56\uFF0C\u8BF7\u68C0\u67E5\u5BF9 pypi.org \u548C files.pythonhosted.org \u7684\u8BBF\u95EE\u3002": "Could not download iPhone dependencies. Check access to pypi.org and files.pythonhosted.org.",
  "\u5B89\u88C5 iPhone \u5DE5\u5177\u4F9D\u8D56\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 Python 3.12 \u73AF\u5883\u548C\u76EE\u5F55\u5199\u5165\u6743\u9650\u3002": "Could not install iPhone dependencies. Check Python 3.12 and directory permissions.",
  "\u4E0D\u652F\u6301\u6B64\u73AF\u5883\u64CD\u4F5C\u3002": "Unsupported setup action.",
  "\u6B63\u5728\u914D\u7F6E\u73AF\u5883\uFF0C\u8BF7\u7B49\u5F85\u5F53\u524D\u5B89\u88C5\u5B8C\u6210\u3002": "Environment setup is already running. Wait for it to finish.",
  "\u8BF7\u5148\u66F4\u65B0\u624B\u52A8\u6307\u5B9A\u7684 pymobiledevice3\u3002": "Update your manually configured pymobiledevice3 first.",
  "\u5DF2\u6307\u5B9A\u7684 FFmpeg \u4E0D\u652F\u6301 H.264\u3002": "The configured FFmpeg does not support H.264.",
  "\u8BF7\u5148\u5B89\u88C5 iPhone \u9884\u89C8\u5DE5\u5177\u3002": "Install the iPhone preview tools first.",
  "\u8BF7\u7528 USB \u8FDE\u63A5\u5E76\u89E3\u9501 iPhone\uFF0C\u7136\u540E\u70B9\u300C\u4FE1\u4EFB\u300D\u3002": "Connect and unlock your iPhone over USB, then tap Trust.",
  "\u8BF7\u5728 iPhone \u4E0A\u6253\u5F00\u5F00\u53D1\u8005\u6A21\u5F0F\u3002": "Turn on Developer Mode on your iPhone.",
  "\u65E0\u6CD5\u51C6\u5907 iPhone\uFF0C\u8BF7\u68C0\u67E5 USB \u8FDE\u63A5\u548C\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002": "Could not prepare your iPhone. Check USB and internet connectivity and try again.",
  "\u6B64\u9875\u9762\u4EC5\u9002\u7528\u4E8E Windows\u3002": "This page is available on Windows.",
  "\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u9875\u9762\u3002": "Could not open the system page.",
  "\u65E0\u6CD5\u8BFB\u53D6 iOS \u6A21\u62DF\u5668\u753B\u9762\u3002\u8BF7\u786E\u8BA4\u6A21\u62DF\u5668\u4ECD\u5728\u8FD0\u884C\u3002": "Could not capture the iOS Simulator screen. Make sure the simulator is still running.",
  "\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u89E3\u7801 HEVC\u3002\u5B89\u88C5 FFmpeg \u540E\u53EF\u8F6C\u6210 H.264\u3002": "This environment cannot decode HEVC. Install FFmpeg to transcode to H.264.",
  "iPhone \u89C6\u9891\u7F16\u7801\u53C2\u6570\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5\u3002": "iPhone video codec parameters are temporarily unavailable. Please retry.",
  "iPhone \u672A\u8FD4\u56DE HEVC \u7F16\u7801\u914D\u7F6E\u3002": "iPhone did not return an HEVC codec configuration.",
  "iPhone \u89C6\u9891\u6D41\u6682\u4E0D\u53EF\u7528\u3002": "iPhone video stream is temporarily unavailable.",
  "WDA \u9700\u8981\u672C\u673A HTTP \u5730\u5740\u548C\u5DF2\u6709\u7684\u4F1A\u8BDD ID\u3002": "WDA requires a local HTTP URL and an existing session ID.",
  "WDA \u4F1A\u8BDD\u4E0D\u53EF\u7528\u3002": "WDA session is unavailable.",
  "WDA \u672A\u8FD4\u56DE PNG \u622A\u56FE\u3002": "WDA did not return a PNG screenshot.",
  "\u5F53\u524D WDA \u4F1A\u8BDD\u652F\u6301\u89E6\u63A7\u3002": "This WDA session supports touch input.",
  "WDA \u672A\u62A5\u544A\u5C4F\u5E55\u5C3A\u5BF8\u3002": "WDA did not report the screen dimensions.",
  "\u627E\u4E0D\u5230 HarmonyOS \u7684 hdc\u3002\u8BF7\u6253\u5F00\u300C\u73AF\u5883\u914D\u7F6E\u300D\u67E5\u770B\u8DEF\u5F84\u8BBE\u7F6E\u3002": "Could not find HarmonyOS hdc. Open Environment Setup to check path settings.",
  "\u65E0\u6CD5\u8BFB\u53D6\u9E3F\u8499\u8BBE\u5907\u753B\u9762\u3002\u8BF7\u786E\u8BA4\u8BBE\u5907\u5DF2\u89E3\u9501\u4E14 hdc \u8FDE\u63A5\u6B63\u5E38\u3002": "Could not capture the HarmonyOS screen. Make sure the device is unlocked and hdc is connected.",
  "\u8BFB\u53D6\u9E3F\u8499\u5E03\u5C40\u8D85\u65F6\u6216\u5931\u8D25\u3002": "Reading the HarmonyOS layout timed out or failed.",
  "\u65E0\u6CD5\u53D6\u5F97\u7528\u4E8E\u6838\u5BF9\u5E03\u5C40\u7684\u9E3F\u8499\u753B\u9762\u3002": "Could not capture a HarmonyOS frame to verify the layout.",
  "\u9E3F\u8499\u8BBE\u5907\u65E0\u6CD5\u5904\u7406\u6B64\u89E6\u63A7\u64CD\u4F5C\u3002": "The HarmonyOS device could not handle that touch action.",
  "\u9E3F\u8499\u8BBE\u5907\u65E0\u6CD5\u5904\u7406\u6B64\u8F93\u5165\u3002": "The HarmonyOS device could not handle that input.",
  "\u65E0\u6CD5\u8BFB\u53D6\u9E3F\u8499\u8BBE\u5907\u6587\u4EF6\u3002\u8BF7\u786E\u8BA4\u8BBE\u5907\u4ECD\u8FDE\u63A5\uFF0C\u5E76\u68C0\u67E5\u8BE5\u8DEF\u5F84\u7684\u8BBF\u95EE\u6743\u9650\u3002": "Could not read HarmonyOS device files. Confirm the device is connected and check path permissions.",
  "\u65E0\u6CD5\u83B7\u53D6 iOS \u6A21\u62DF\u5668\u5C4F\u5E55\u5C3A\u5BF8\u3002": "Could not determine the iOS Simulator screen size.",
  "\u8BFB\u53D6 iOS \u6A21\u62DF\u5668\u5E03\u5C40\u8D85\u65F6\u6216\u5931\u8D25\u3002": "Reading the iOS Simulator layout timed out or failed.",
  "\u65E0\u6CD5\u53D6\u5F97\u7528\u4E8E\u6838\u5BF9\u5E03\u5C40\u7684 iOS \u6A21\u62DF\u5668\u753B\u9762\u3002": "Could not capture an iOS Simulator frame to verify the layout.",
  "iOS \u6A21\u62DF\u5668\u65E0\u6CD5\u5904\u7406\u6B64\u89E6\u63A7\u64CD\u4F5C\u3002": "The iOS Simulator could not handle that touch action.",
  "iOS \u6A21\u62DF\u5668\u65E0\u6CD5\u5904\u7406\u6B64\u6587\u672C\u8F93\u5165\u3002": "The iOS Simulator could not handle that text input.",
  "iOS \u6A21\u62DF\u5668\u65E0\u6CD5\u5904\u7406\u6B64\u8F93\u5165\u3002": "The iOS Simulator could not handle that input."
});
var FILE_ROOT_KEYS = Object.freeze({
  \u5171\u4EAB\u5B58\u50A8: "files.root.shared",
  \u6A21\u62DF\u5668\u5A92\u4F53: "files.root.simulator",
  "iPhone \u5A92\u4F53": "files.root.iphone",
  \u9E3F\u8499\u6587\u4EF6: "files.root.harmony"
});
function createTranslator(dict = zh) {
  return (key, params) => {
    const template = dict[key] ?? en[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (match, name2) => name2 in params ? String(params[name2]) : match);
  };
}
var defaultT = createTranslator(zh);
function displayDeviceName(device, t = defaultT) {
  if (!device) return "";
  if (device.simulator && device.name.endsWith(" \u6A21\u62DF\u5668")) {
    const name2 = t("device.simulatorName", { name: device.name.slice(0, -4) });
    return device.background ? t("device.background", { name: name2 }) : name2;
  }
  return device.name;
}
function displayFileRoot(root, t = defaultT) {
  const key = FILE_ROOT_KEYS[root];
  return key ? t(key) : root;
}
function localizeMessage(message, t = defaultT) {
  if (!message || t("lang") === "zh") return message;
  const text = String(message);
  if (Object.hasOwn(HOST_ERROR_EN, text)) return HOST_ERROR_EN[text];
  const iphoneInput = text.match(/^iPhone 输入失败，状态 (\d+)$/);
  if (iphoneInput) return "iPhone input failed with status " + iphoneInput[1];
  const prefixed = text.match(/^(Android|iPhone|HarmonyOS) · (.+)$/s);
  if (prefixed) return prefixed[1] + " \xB7 " + localizeMessage(prefixed[2], t);
  return text;
}

// src/client/layout.js
var BOUNDS = /^\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]$/;
var MAX_NODES = 6e3;
function androidLayout(xml, width, height, t = defaultT) {
  const document2 = new DOMParser().parseFromString(xml, "application/xml");
  const root = document2.documentElement;
  if (root.localName !== "hierarchy" || document2.querySelector("parsererror")) {
    throw new Error(t("layout.invalidXml"));
  }
  const pending = [{ source: root, parent: null, depth: 0 }];
  const nodes = [];
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop();
    const match = source.getAttribute("bounds")?.match(BOUNDS);
    let owner = parent;
    if (match) {
      const [, left, top, right, bottom] = match.map(Number);
      const start = { x: clamp(left / width), y: clamp(top / height) };
      const end = { x: clamp(right / width), y: clamp(bottom / height) };
      const w = end.x - start.x;
      const h = end.y - start.y;
      const identifier = source.getAttribute("resource-id")?.slice(0, 180) || "";
      const type = source.getAttribute("class")?.slice(0, 160) || "View";
      const label = source.getAttribute("password") === "true" ? "" : (source.getAttribute("text") || source.getAttribute("content-desc") || "").trim().slice(0, 100);
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label };
        nodes.push(owner);
      }
    }
    for (let child = source.lastElementChild; child; child = child.previousElementSibling) {
      if (child.localName === "node") pending.push({ source: child, parent: owner, depth: depth + 1 });
    }
  }
  return nodes;
}
function harmonyLayout(tree, width, height, t = defaultT) {
  if (!tree || typeof tree !== "object") throw new Error(t("layout.invalidHarmony"));
  const roots = Array.isArray(tree) ? tree : [tree];
  const pending = roots.map((source) => ({ source, parent: null, depth: 0 })).reverse();
  const nodes = [];
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop();
    const attrs = source?.attributes ?? source;
    const match = typeof attrs?.bounds === "string" ? attrs.bounds.replace(/\s/g, "").match(BOUNDS) : null;
    let owner = parent;
    if (match) {
      const [, left, top, right, bottom] = match.map(Number);
      const start = { x: clamp(left / width), y: clamp(top / height) };
      const end = { x: clamp(right / width), y: clamp(bottom / height) };
      const w = end.x - start.x;
      const h = end.y - start.y;
      const identifier = String(attrs.id || attrs.key || "").slice(0, 180);
      const type = String(attrs.type || "Component").slice(0, 160);
      const secret = attrs.password === true || attrs.password === "true" || attrs.inputType === "password";
      const label = secret ? "" : String(attrs.text || attrs.description || "").trim().slice(0, 100);
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label };
        nodes.push(owner);
      }
    }
    const children = Array.isArray(source?.children) ? source.children : [];
    for (let index = children.length - 1; index >= 0; index--) {
      const child = children[index];
      if (child && typeof child === "object") pending.push({ source: child, parent: owner, depth: depth + 1 });
    }
  }
  return nodes;
}
function iosSimulatorLayout(tree, width, height, t = defaultT) {
  const roots = Array.isArray(tree) ? tree : tree && typeof tree === "object" ? [tree] : null;
  if (!roots) throw new Error(t("layout.invalidIosSimulator"));
  const fallbackWidth = width || roots[0]?.frame?.width || 0;
  const fallbackHeight = height || roots[0]?.frame?.height || 0;
  if (!(fallbackWidth > 0 && fallbackHeight > 0)) return [];
  const pending = [];
  for (let index = roots.length - 1; index >= 0; index--) {
    const root = roots[index];
    if (root && typeof root === "object") pending.push({ source: root, parent: null, depth: 0 });
  }
  const nodes = [];
  for (let count = 0; pending.length && count < MAX_NODES; count++) {
    const { source, parent, depth } = pending.pop();
    const frame = source?.frame;
    let owner = parent;
    if (frame && Number.isFinite(frame.x) && Number.isFinite(frame.y) && Number.isFinite(frame.width) && Number.isFinite(frame.height)) {
      const start = { x: clamp(frame.x / fallbackWidth), y: clamp(frame.y / fallbackHeight) };
      const end = { x: clamp((frame.x + frame.width) / fallbackWidth), y: clamp((frame.y + frame.height) / fallbackHeight) };
      const w = end.x - start.x;
      const h = end.y - start.y;
      const identifier = String(source.AXUniqueId || "").slice(0, 180);
      const type = String(source.type || source.role?.replace(/^AX/, "") || "Element").slice(0, 160);
      const secret = source.role === "AXSecureTextField" || source.type === "SecureTextField";
      const rawValue = typeof source.AXValue === "string" ? source.AXValue : "";
      const label = secret ? "" : String(source.AXLabel || source.title || rawValue).trim().slice(0, 100);
      if (w > 0 && h > 0 && (w < 0.97 || h < 0.97 || identifier || label)) {
        owner = { start, end, parent, depth, area: w * h, identifier, type, label };
        nodes.push(owner);
      }
    }
    const children = Array.isArray(source?.children) ? source.children : [];
    for (let index = children.length - 1; index >= 0; index--) {
      const child = children[index];
      if (child && typeof child === "object") pending.push({ source: child, parent: owner, depth: depth + 1 });
    }
  }
  return nodes;
}
function wdaLayout(xml, t = defaultT) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error(t("layout.invalidIos"));
  const app = doc.querySelector("XCUIElementTypeApplication") || doc.documentElement;
  const width = Number(app.getAttribute("width"));
  const height = Number(app.getAttribute("height"));
  if (!(width > 0 && height > 0)) return [];
  const tree = { children: [] };
  const pending = [{ element: app, parent: tree }];
  for (let i = 0; pending.length && i < MAX_NODES; i++) {
    const { element, parent } = pending.pop();
    const attr = (key) => element.getAttribute(key);
    if (attr("visible") === "false" && element.childElementCount === 0) continue;
    const type = (attr("type") || element.localName).replace(/^XCUIElementType/, "");
    const node = {
      type,
      children: [],
      frame: { x: Number(attr("x")), y: Number(attr("y")), width: Number(attr("width")), height: Number(attr("height")) },
      AXUniqueId: attr("identifier") || (type === "SecureTextField" ? "" : attr("name")),
      AXLabel: attr("label")
    };
    parent.children.push(node);
    for (let child = element.lastElementChild; child; child = child.previousElementSibling) {
      pending.push({ element: child, parent: node });
    }
  }
  return iosSimulatorLayout(tree.children, width, height, t);
}
function hitLayout(nodes, point, radius) {
  let best = null;
  let bestDistance = Infinity;
  for (const node of nodes) {
    const dx = Math.max(0, node.start.x - point.x, point.x - node.end.x) / radius.x;
    const dy = Math.max(0, node.start.y - point.y, point.y - node.end.y) / radius.y;
    const distance = dx * dx + dy * dy;
    if (distance > 1 || distance > bestDistance) continue;
    if (!best || distance < bestDistance || node.area < best.area || node.area === best.area && node.depth > best.depth) {
      best = node;
      bestDistance = distance;
    }
  }
  return best;
}
function parentElement(element) {
  let parent = element?.parent;
  while (parent) {
    const sameBounds = parent.start.x === element.start.x && parent.start.y === element.start.y && parent.end.x === element.end.x && parent.end.y === element.end.y;
    if (!sameBounds) return parent;
    parent = parent.parent;
  }
  return element;
}
function layoutTitle(element, compact = false) {
  if (!element) return "";
  const id = compact ? element.identifier?.split("/").at(-1) : element.identifier;
  return [element.type.split(".").at(-1), id || element.label].filter(Boolean).join(" \xB7 ");
}
function similarPixels(first, second) {
  let changed = 0;
  let difference = 0;
  for (let offset = 0; offset < first.length; offset += 4) {
    const delta = (Math.abs(first[offset] - second[offset]) + Math.abs(first[offset + 1] - second[offset + 1]) + Math.abs(first[offset + 2] - second[offset + 2])) / 3;
    difference += delta;
    if (delta > 35) changed++;
  }
  const pixels = first.length / 4;
  return changed <= pixels * 0.08 && difference <= pixels * 8;
}
function matchesFrozenFrame(frame, screenshot) {
  if (Math.abs(frame.width / frame.height - screenshot.width / screenshot.height) > 0.013) return false;
  const width = frame.width > frame.height ? 96 : 48;
  const height = frame.width > frame.height ? 48 : 96;
  const read = (image) => {
    const sample = document.createElement("canvas");
    sample.width = width;
    sample.height = height;
    const gc = sample.getContext("2d", { willReadFrequently: true });
    gc.drawImage(image, 0, 0, width, height);
    return gc.getImageData(0, 0, width, height).data;
  };
  return similarPixels(read(frame), read(screenshot));
}

// src/client/annotation-popup.jsx
function AnnotationPopup({ mark, canvas, viewport, busy, error, onCancel, onAdd, t = defaultT }) {
  const [note, setNote] = (0, import_react2.useState)("");
  const input = (0, import_react2.useRef)(null);
  const popup = (0, import_react2.useRef)(null);
  (0, import_react2.useLayoutEffect)(() => {
    const form = popup.current;
    const frame = canvas.current;
    const owner = viewport.current;
    if (!form || !frame || !owner) return;
    function place() {
      const position = notePosition(
        frame.getBoundingClientRect(),
        owner.getBoundingClientRect(),
        mark,
        { width: form.offsetWidth, height: form.offsetHeight }
      );
      form.style.left = position.left + "px";
      form.style.top = position.top + "px";
    }
    place();
    input.current.focus({ preventScroll: true });
    const observer = new ResizeObserver(place);
    for (const element of [form, frame, owner]) observer.observe(element);
    return () => observer.disconnect();
  }, [mark.id, canvas, viewport]);
  const submit = () => {
    if (!busy) onAdd(note.trim());
  };
  return /* @__PURE__ */ import_react2.default.createElement(
    "form",
    {
      ref: popup,
      className: "mdp-note-popup",
      "aria-label": t("popup.aria", { id: mark.id }),
      onSubmit: (event) => {
        event.preventDefault();
        submit();
      },
      onKeyDown: (event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && !busy) {
          event.preventDefault();
          event.stopPropagation();
          onCancel();
        } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          event.stopPropagation();
          submit();
        }
      }
    },
    /* @__PURE__ */ import_react2.default.createElement("div", { className: "mdp-note-popup-header" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "mdp-marker", "aria-hidden": "true" }, mark.id), /* @__PURE__ */ import_react2.default.createElement("strong", { title: layoutTitle(mark.element) }, layoutTitle(mark.element, true) || t("popup.defaultTitle")), /* @__PURE__ */ import_react2.default.createElement(
      import_dsh_client_ui_primitives.Button,
      {
        size: "sm",
        className: "mdp-icon-button",
        "aria-label": t("popup.cancel"),
        disabled: busy,
        icon: /* @__PURE__ */ import_react2.default.createElement(CloseIcon, { size: 14 }),
        onClick: onCancel
      }
    )),
    /* @__PURE__ */ import_react2.default.createElement(
      "textarea",
      {
        ref: input,
        className: "mdp-note-popup-input",
        "aria-label": t("popup.noteAria"),
        placeholder: t("popup.placeholder"),
        maxLength: 1e3,
        rows: 2,
        value: note,
        readOnly: busy,
        onChange: (event) => setNote(event.target.value)
      }
    ),
    /* @__PURE__ */ import_react2.default.createElement("div", { className: "mdp-note-popup-footer" }, /* @__PURE__ */ import_react2.default.createElement(
      import_dsh_client_ui_primitives.Button,
      {
        type: "submit",
        size: "sm",
        variant: "primary",
        disabled: busy
      },
      busy ? t("popup.adding") : t("popup.addToDraft")
    )),
    error && /* @__PURE__ */ import_react2.default.createElement("div", { className: "mdp-note-popup-error", role: "alert" }, error)
  );
}

// src/client/capture.js
var RECORD_FPS = 24;
var RECORD_LIMIT_MS = 5 * 60 * 1e3;
var RECORD_LIMIT_BYTES = 96 * 1024 * 1024;
var BITRATE = 24e5;
var canvasBlob = (canvas, t = defaultT) => new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error(t("error.exportFailed"))), "image/png"));
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function captureFilename(kind, extension) {
  return "mobile-" + kind + "-" + (/* @__PURE__ */ new Date()).toISOString().replaceAll(":", "-").slice(0, 19) + "Z." + extension;
}
function canRecordCanvas(canvas) {
  return typeof canvas?.captureStream === "function" && typeof globalThis.MediaRecorder === "function";
}
function newRecorder(stream) {
  const options = { videoBitsPerSecond: BITRATE };
  for (const mimeType of ["video/mp4", "video/webm;codecs=vp8", "video/webm"]) {
    if (!MediaRecorder.isTypeSupported(mimeType)) continue;
    try {
      return new MediaRecorder(stream, { ...options, mimeType });
    } catch {
    }
  }
  return new MediaRecorder(stream, options);
}
function recordCanvas(source, t = defaultT) {
  const size = Math.max(source.width, source.height);
  const scale = Math.min(1, 1440 / size);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.floor(source.width * scale / 2) * 2);
  canvas.height = Math.max(2, Math.floor(source.height * scale / 2) * 2);
  const gc = canvas.getContext("2d", { alpha: false });
  function draw() {
    if (!source.width || !source.height) return;
    const fit = Math.min(canvas.width / source.width, canvas.height / source.height);
    const width = source.width * fit;
    const height = source.height * fit;
    gc.fillRect(0, 0, canvas.width, canvas.height);
    gc.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }
  draw();
  const stream = canvas.captureStream(RECORD_FPS);
  const releaseTracks = () => {
    for (const track of stream.getTracks()) track.stop();
  };
  let recorder, frameTimer, deadline;
  let bytes = 0;
  const chunks = [];
  function stopDrawing() {
    clearInterval(frameTimer);
    clearTimeout(deadline);
  }
  function stop() {
    stopDrawing();
    if (recorder.state !== "inactive") recorder.stop();
  }
  try {
    recorder = newRecorder(stream);
    const done = new Promise((resolve, reject) => {
      recorder.addEventListener("dataavailable", ({ data }) => {
        if (!data.size) return;
        chunks.push(data);
        bytes += data.size;
        if (bytes >= RECORD_LIMIT_BYTES) stop();
      });
      recorder.addEventListener("error", () => {
        stopDrawing();
        releaseTracks();
        reject(new Error(t("error.recordEncodeFailed")));
      }, { once: true });
      recorder.addEventListener("stop", () => {
        stopDrawing();
        releaseTracks();
        const type = recorder.mimeType || chunks[0]?.type || "video/webm";
        if (bytes) resolve(new Blob(chunks, { type }));
        else reject(new Error(t("error.recordEmpty")));
      }, { once: true });
    });
    recorder.start(500);
    draw();
    frameTimer = setInterval(draw, 1e3 / RECORD_FPS);
    deadline = setTimeout(stop, RECORD_LIMIT_MS);
    return { done, stop };
  } catch (error) {
    stopDrawing();
    releaseTracks();
    throw error;
  }
}

// src/client/capture-controls.jsx
var import_react3 = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
function elapsedLabel(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map((value) => String(value).padStart(2, "0")).join(":");
}
function CaptureControls({
  ready,
  canRecord,
  canOpenCamera,
  openingCamera,
  recording,
  hasFiles,
  filesOpen,
  onAction,
  onStop,
  t = defaultT
}) {
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [elapsed, setElapsed] = (0, import_react3.useState)(0);
  (0, import_react3.useEffect)(() => {
    if (!recording || recording.saving) return;
    function update() {
      setElapsed(Math.floor((Date.now() - recording.started) / 1e3));
    }
    update();
    const timer = setInterval(update, 300);
    return () => clearInterval(timer);
  }, [recording]);
  const items = [];
  if (ready) {
    items.push({ id: "screenshot", label: t("capture.screenshot") });
    if (canRecord && !recording) items.push({ id: "record", label: t("capture.record") });
    if (canOpenCamera) items.push({ id: "camera", label: openingCamera ? t("capture.openingCamera") : t("capture.camera"), disabled: openingCamera });
  }
  if (hasFiles) {
    if (items.length) items.push({ id: "files-separator", type: "separator" });
    items.push({
      id: "files",
      label: filesOpen ? t("capture.closeFiles") : t("capture.files"),
      icon: /* @__PURE__ */ import_react3.default.createElement(FolderOpenIcon, { size: 15 })
    });
  }
  return /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement(
    import_dsh_client_ui_primitives2.Menu,
    {
      open,
      onClose: () => setOpen(false),
      onSelect: (id) => {
        setOpen(false);
        onAction(id);
      },
      align: "end",
      portal: true,
      autoFocus: true,
      items,
      anchor: /* @__PURE__ */ import_react3.default.createElement(
        import_dsh_client_ui_primitives2.Button,
        {
          size: "sm",
          "aria-haspopup": "menu",
          "aria-expanded": open,
          icon: /* @__PURE__ */ import_react3.default.createElement(ScreenshotIcon, { size: 15 }),
          onClick: () => setOpen(!open)
        },
        t("capture.menu")
      )
    }
  ), recording && /* @__PURE__ */ import_react3.default.createElement(
    import_dsh_client_ui_primitives2.Button,
    {
      size: "sm",
      className: "mdp-recording",
      "aria-label": recording.saving ? void 0 : t("capture.stopRecordingAria"),
      title: recording.saving ? void 0 : t("capture.stopRecordingTitle"),
      disabled: recording.saving,
      icon: /* @__PURE__ */ import_react3.default.createElement(StopIcon, { size: 13 }),
      onClick: onStop
    },
    recording.saving ? t("capture.saving") : t("capture.recording", { elapsed: elapsedLabel(elapsed) })
  ));
}

// src/client/device-files.jsx
var import_react4 = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");
function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KiB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MiB";
}
function DeviceFiles({ session, load, request: request2, onClose, t = defaultT }) {
  const [path, setPath] = (0, import_react4.useState)([]);
  const [reload, setReload] = (0, import_react4.useState)(0);
  const [result, setResult] = (0, import_react4.useState)(null);
  const [error, setError] = (0, import_react4.useState)("");
  const [transfer, setTransfer] = (0, import_react4.useState)(null);
  const [notice, setNotice] = (0, import_react4.useState)("");
  const endpoint = "/sessions/" + session.id;
  const busy = !result && !error || !!transfer;
  (0, import_react4.useEffect)(() => {
    const abort = new AbortController();
    load(endpoint + "/files", { path }, { signal: abort.signal }).then((listing) => {
      if (!abort.signal.aborted) setResult(listing);
    }, (failure) => {
      if (!abort.signal.aborted) setError(failure.message);
    });
    return () => abort.abort();
  }, [endpoint, load, path, reload]);
  (0, import_react4.useEffect)(() => () => transfer?.abort.abort(), [transfer]);
  function navigate(next) {
    setResult(null);
    setError("");
    setNotice("");
    if (next) setPath(next);
    else setReload((value) => value + 1);
  }
  async function download(entry) {
    if (busy) return;
    const abort = new AbortController();
    setTransfer({ abort, name: entry.name });
    setError("");
    setNotice("");
    try {
      const response = await request2(endpoint + "/download", {
        method: "POST",
        body: JSON.stringify({ path: [...path, entry.name] }),
        signal: abort.signal
      });
      if (!response.ok) {
        const result2 = await response.json().catch(() => ({}));
        throw new Error(result2.error || t("files.downloadFailed"));
      }
      const file = await response.blob();
      if (abort.signal.aborted) return;
      downloadBlob(file, entry.name);
      setNotice(entry.name);
    } catch (failure) {
      if (!abort.signal.aborted) setError(failure.message);
    } finally {
      if (!abort.signal.aborted) setTransfer(null);
    }
  }
  const heading = [displayFileRoot(session.files.root, t), ...path].join(" / ");
  return /* @__PURE__ */ import_react4.default.createElement("section", { className: "mdp-files", "aria-label": t("files.aria") }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "mdp-files-header" }, path.length > 0 && /* @__PURE__ */ import_react4.default.createElement(
    import_dsh_client_ui_primitives3.Button,
    {
      size: "sm",
      className: "mdp-icon-button",
      "aria-label": t("files.up"),
      disabled: busy,
      icon: /* @__PURE__ */ import_react4.default.createElement(ChevronLeftIcon, { size: 15 }),
      onClick: () => navigate(path.slice(0, -1))
    }
  ), /* @__PURE__ */ import_react4.default.createElement("h3", { title: heading }, heading), /* @__PURE__ */ import_react4.default.createElement(
    import_dsh_client_ui_primitives3.Button,
    {
      size: "sm",
      className: "mdp-icon-button",
      "aria-label": t("files.refresh"),
      disabled: busy,
      icon: /* @__PURE__ */ import_react4.default.createElement(RefreshIcon, { size: 15 }),
      onClick: () => navigate()
    }
  ), /* @__PURE__ */ import_react4.default.createElement(
    import_dsh_client_ui_primitives3.Button,
    {
      size: "sm",
      className: "mdp-icon-button",
      "aria-label": t("files.close"),
      icon: /* @__PURE__ */ import_react4.default.createElement(CloseIcon, { size: 15 }),
      onClick: onClose
    }
  )), error && /* @__PURE__ */ import_react4.default.createElement("p", { className: "mdp-files-message", role: "alert" }, localizeMessage(error, t)), busy && /* @__PURE__ */ import_react4.default.createElement("p", { className: "mdp-files-message", role: "status" }, /* @__PURE__ */ import_react4.default.createElement(import_dsh_client_ui_primitives3.StateDot, { state: "ongoing", size: 12 }), transfer ? t("files.downloading", { name: transfer.name }) : t("files.loading")), notice && /* @__PURE__ */ import_react4.default.createElement("p", { className: "mdp-files-message", role: "status" }, t("files.downloaded", { name: notice })), result && (result.entries.length ? /* @__PURE__ */ import_react4.default.createElement("ul", { className: "mdp-file-list", "aria-label": t("files.listAria") }, result.entries.map((entry) => /* @__PURE__ */ import_react4.default.createElement("li", { key: entry.name }, entry.kind === "folder" ? /* @__PURE__ */ import_react4.default.createElement(
    import_dsh_client_ui_primitives3.Button,
    {
      size: "sm",
      className: "mdp-file-label",
      disabled: busy,
      onClick: () => navigate([...path, entry.name])
    },
    /* @__PURE__ */ import_react4.default.createElement(FolderOpenIcon, { size: 15 }),
    /* @__PURE__ */ import_react4.default.createElement("span", { className: "mdp-file-name", title: entry.name }, entry.name)
  ) : /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "mdp-file-label" }, /* @__PURE__ */ import_react4.default.createElement(FileIcon, { size: 15 }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "mdp-file-name", title: entry.name }, entry.name)), /* @__PURE__ */ import_react4.default.createElement("span", { className: "mdp-file-size" }, formatSize(entry.bytes)), /* @__PURE__ */ import_react4.default.createElement(
    import_dsh_client_ui_primitives3.Button,
    {
      size: "sm",
      className: "mdp-icon-button",
      "aria-label": t("files.downloadAria", { name: entry.name }),
      disabled: busy || entry.bytes > session.files.maxBytes,
      title: entry.bytes > session.files.maxBytes ? t("files.tooLargeTitle", { limit: formatSize(session.files.maxBytes) }) : t("files.downloadTitle"),
      icon: /* @__PURE__ */ import_react4.default.createElement(DownloadIcon, { size: 15 }),
      onClick: () => download(entry)
    }
  ))))) : /* @__PURE__ */ import_react4.default.createElement("p", { className: "mdp-files-message" }, t("files.empty"))), result?.truncated && /* @__PURE__ */ import_react4.default.createElement("p", { className: "mdp-files-message" }, t("files.truncated", { count: result.entries.length })));
}

// src/client/draft-annotations.js
function editable(input) {
  return input.phase === "plain" || input.phase === "claimed";
}
function removeQuote(card, summaryText) {
  const sources = card.querySelectorAll("[data-composer-input] [data-composer-quote] [data-quote-preview-text]");
  for (const source of sources) {
    if (![...source.children].some((part) => part.textContent === summaryText)) continue;
    const button = source.closest("[data-removable]")?.querySelector("button:not(:disabled)");
    if (!button) return false;
    button.click();
    return true;
  }
  return false;
}
function createDraftAnnotations(conversation, t = defaultT) {
  const composers = /* @__PURE__ */ new Map();
  const sessions = /* @__PURE__ */ new Map();
  function composerFor(sessionId) {
    return [...composers.get(sessionId) || []].reverse().find(({ card }) => card.isConnected && !card.closest("[hidden], [inert]"));
  }
  function reconcile(sessionId) {
    const links = sessions.get(sessionId);
    const composer = links?.size && composerFor(sessionId);
    if (!composer) return;
    const input = composer.input();
    if (!editable(input)) return;
    for (const [id, link] of links) {
      if (input.draftRev < link.draftRev) continue;
      const hasQuote = input.draft.includes(link.quoteText);
      const hasAttachment = input.attachmentIds.includes(id);
      if (hasQuote && !hasAttachment) removeQuote(composer.card, link.summaryText);
      else if (hasAttachment && !hasQuote) composer.actions.removeAttachment(id);
      else if (!hasQuote && !hasAttachment) {
        links.delete(id);
        conversation.releaseDraftAttachments(link.attachments);
        link.onRemove();
      }
    }
    if (!links.size) sessions.delete(sessionId);
  }
  return {
    bind(sessionId, composer) {
      const mounted = composers.get(sessionId) || /* @__PURE__ */ new Set();
      mounted.add(composer);
      composers.set(sessionId, mounted);
      return () => {
        mounted.delete(composer);
        if (!mounted.size) composers.delete(sessionId);
      };
    },
    actions(sessionId) {
      return composerFor(sessionId)?.actions;
    },
    track(sessionId, link, onRemove) {
      const links = sessions.get(sessionId) || /* @__PURE__ */ new Map();
      const id = link.attachments[0].id;
      links.set(id, { ...link, onRemove });
      sessions.set(sessionId, links);
      return id;
    },
    reconcile,
    remove(sessionId, id) {
      const link = sessions.get(sessionId)?.get(id);
      if (!link) return;
      const composer = composerFor(sessionId);
      if (!composer) throw new Error(t("draft.removeNoComposer"));
      const input = composer.input();
      if (!editable(input)) throw new Error(t("draft.removeSubmitting"));
      if (input.draft.includes(link.quoteText)) {
        if (!removeQuote(composer.card, link.summaryText)) throw new Error(t("draft.removeNotFound"));
      } else {
        reconcile(sessionId);
      }
    }
  };
}

// src/client/input.js
var HID_KEYS = Object.freeze({
  Enter: 40,
  Escape: 41,
  Backspace: 42,
  Tab: 43,
  Space: 44,
  Minus: 45,
  Equal: 46,
  BracketLeft: 47,
  BracketRight: 48,
  Backslash: 49,
  Semicolon: 51,
  Quote: 52,
  Backquote: 53,
  Comma: 54,
  Period: 55,
  Slash: 56,
  Delete: 76,
  ArrowRight: 79,
  ArrowLeft: 80,
  ArrowDown: 81,
  ArrowUp: 82,
  ControlLeft: 224,
  ShiftLeft: 225,
  AltLeft: 226,
  MetaLeft: 227,
  ControlRight: 228,
  ShiftRight: 229,
  AltRight: 230,
  MetaRight: 231
});
function hidUsage(code) {
  if (/^Key[A-Z]$/.test(code)) return code.charCodeAt(3) - 65 + 4;
  if (/^Digit[1-9]$/.test(code)) return Number(code[5]) + 29;
  if (code === "Digit0") return 39;
  return Object.hasOwn(HID_KEYS, code) ? HID_KEYS[code] : void 0;
}
function inputQueue(send, fault, t = defaultT) {
  const pending = [];
  let running = false;
  let closed = false;
  async function drain() {
    if (running) return;
    running = true;
    try {
      while (pending.length && !closed) {
        await send(pending.shift());
      }
    } catch (error) {
      pending.splice(0);
      fault(error);
    } finally {
      running = false;
    }
  }
  return {
    push(event) {
      if (closed) return;
      const tail = pending.at(-1);
      if (event.phase === "move" && tail?.phase === "move") {
        pending[pending.length - 1] = event;
      } else if (pending.length >= 24) {
        pending.splice(0);
        fault(new Error(t("error.inputBacklog")));
        return;
      } else pending.push(event);
      void drain();
    },
    close() {
      closed = true;
      pending.splice(0);
    }
  };
}

// src/client/visual-layout.js
function visualRegions({ data, width, height }, type) {
  const edges = new Uint8Array(width * height);
  const queue = new Int32Array(edges.length);
  const regions = [];
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const pixel = y * width + x;
      for (let channel = 0; channel < 3; channel++) {
        const i = pixel * 4 + channel;
        if (Math.abs(data[i] - data[i - 4]) >= 32 || Math.abs(data[i] - data[i - width * 4]) >= 32) {
          edges[pixel] = 1;
          break;
        }
      }
    }
  }
  for (let seed = 0; seed < edges.length && regions.length < 350; seed++) {
    if (!edges[seed]) continue;
    queue[0] = seed;
    edges[seed] = 0;
    let count = 1, left = width, top = height, right = 0, bottom = 0;
    for (let i = 0; i < count; i++) {
      const x = queue[i] % width, y = Math.floor(queue[i] / width);
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
      for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
        for (let col = Math.max(0, x - 3); col <= Math.min(width - 1, x + 3); col++) {
          const index = row * width + col;
          if (!edges[index]) continue;
          edges[index] = 0;
          queue[count++] = index;
        }
      }
    }
    const w = right - left, h = bottom - top;
    if (w < 8 || h < 5 || count < 16 || w * h > width * height * 0.65) continue;
    const start = { x: left / width, y: top / height };
    const end = { x: right / width, y: bottom / height };
    regions.push({ start, end, area: w * h / edges.length, type, label: "", identifier: "", depth: 0, parent: null });
  }
  return regions;
}
function estimateLayout(frame, type) {
  const sample = document.createElement("canvas");
  const scale = Math.min(1, 720 / Math.max(frame.width, frame.height));
  sample.width = Math.max(1, Math.round(frame.width * scale));
  sample.height = Math.max(1, Math.round(frame.height * scale));
  const context = sample.getContext("2d", { willReadFrequently: true });
  context.drawImage(frame, 0, 0, sample.width, sample.height);
  return visualRegions(context.getImageData(0, 0, sample.width, sample.height), type);
}

// src/client/preview-grace.js
function previewGrace(expire, delay = 1e4) {
  let timer, deadline;
  function cancel() {
    clearTimeout(timer);
    timer = void 0;
  }
  function release() {
    cancel();
    expire();
  }
  return {
    hide() {
      if (timer !== void 0) return;
      deadline = Date.now() + delay;
      timer = setTimeout(release, delay);
    },
    show() {
      if (timer !== void 0 && Date.now() >= deadline) release();
      else cancel();
    },
    cancel
  };
}

// src/client/preview-glyph.jsx
var import_react5 = __toESM(require("react"), 1);
function PreviewGlyph({ size = 16, accent = false, className }) {
  return /* @__PURE__ */ import_react5.default.createElement(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      className,
      "data-mobile-preview-glyph": "",
      "data-accent": accent ? "" : void 0,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.65",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    },
    /* @__PURE__ */ import_react5.default.createElement("path", { d: "M17 6.6v-1A2.6 2.6 0 0 0 14.4 3H7.2a2.6 2.6 0 0 0-2.6 2.6v12.8A2.6 2.6 0 0 0 7.2 21h7.2a2.6 2.6 0 0 0 2.6-2.6v-.9" }),
    /* @__PURE__ */ import_react5.default.createElement("path", { d: "M9 17.9h3.3" }),
    /* @__PURE__ */ import_react5.default.createElement(
      "path",
      {
        d: "M15 8.7h4.4a2.2 2.2 0 0 1 2.2 2.2v2.2a2.2 2.2 0 0 1-2.2 2.2h-2.8l-2.6 1.6.4-1.8a2.2 2.2 0 0 1-1.6-2.1v-2.1A2.2 2.2 0 0 1 15 8.7Z",
        fill: "currentColor",
        fillOpacity: ".15"
      }
    ),
    /* @__PURE__ */ import_react5.default.createElement("path", { d: "M16 12h2.4" })
  );
}

// src/client/setup-panel.jsx
var import_react6 = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives4 = require("@deepseek-ai/dsh-client-ui-primitives");
var LINKS = {
  adb: "https://developer.android.com/tools/releases/platform-tools",
  scrcpy: "https://github.com/Genymobile/scrcpy/releases/tag/v5.0.1",
  drivers: "https://developer.android.com/studio/run/oem-usb",
  ios: "https://doronz88.github.io/pymobiledevice3/latest/",
  goIos: "https://github.com/danielpaulus/go-ios/releases",
  ffmpeg: "https://ffmpeg.org/download.html",
  axe: "https://github.com/cameroncooke/AXe/releases/tag/v2.2.0",
  harmony: "https://developer.huawei.com/consumer/cn/download/"
};
var actionProgress = {
  android: "setup.installingAndroid",
  ios: "setup.installingIos",
  goIos: "setup.installingGoIos",
  ffmpeg: "setup.installingFfmpeg",
  axe: "setup.installingAxe",
  mount: "setup.preparingIphone",
  androidDrivers: "setup.openingPage",
  appleDevices: "setup.openingPage"
};
function Guide({ name: name2, children }) {
  return /* @__PURE__ */ import_react6.default.createElement("a", { href: LINKS[name2], target: "_blank", rel: "noreferrer" }, children);
}
function Requirement({ name: name2, status, action, t }) {
  const ready = status === "managed" || status === "existing";
  const idle = status === "optional" || status === "pending";
  return /* @__PURE__ */ import_react6.default.createElement("li", null, /* @__PURE__ */ import_react6.default.createElement("span", null, name2), /* @__PURE__ */ import_react6.default.createElement("span", { className: "mdp-setup-state" }, /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.StateDot, { size: 6, state: ready ? "done" : idle ? "idle" : "warning" }), t("setup.status." + status), action));
}
function harmonyDeviceSummary(harmony, t) {
  const target = harmony?.target;
  if (!target) return "";
  const device = [
    target.model || target.serial,
    target.apiVersion ? "API " + target.apiVersion : target.osVersion
  ].filter(Boolean).join(" \xB7 ");
  const parts = [t("setup.harmonyDetected", { device })];
  if (harmony.details?.filesRoot) {
    parts.push(t("setup.harmonyFilesPath", { path: harmony.details.filesRoot }));
  }
  return parts.join(" \xB7 ");
}
function simulatorDeviceLabel(target, details, t) {
  if (!target) return "";
  const name2 = displayDeviceName({ ...target, simulator: true }, t);
  const points = details?.points;
  const resolution = points ? `${points.width}\xD7${points.height} pt${points.scale ? " @" + points.scale + "x" : ""}` : "";
  return [name2, target.version ? "iOS " + target.version : "", resolution].filter(Boolean).join(" \xB7 ");
}
function SetupPanel({
  report,
  checking,
  running,
  error,
  notice,
  onCheck,
  onAction,
  onClose,
  initialTab,
  androidReady,
  phones,
  selectedId,
  t = defaultT
}) {
  const [kind, setKind] = (0, import_react6.useState)(initialTab);
  const [phoneChoice, setPhoneChoice] = (0, import_react6.useState)("");
  const [harmonyChoice, setHarmonyChoice] = (0, import_react6.useState)("");
  const [simulatorChoice, setSimulatorChoice] = (0, import_react6.useState)("");
  const android = kind === "android";
  const ios = kind === "ios";
  const simulator = kind === "simulator";
  const harmony = kind === "harmony";
  const windows = report?.platform === "win32";
  const job = running || report?.installing;
  const busy = checking || !!job;
  const phone = phones.find((entry) => entry.id === phoneChoice) || phones.find((entry) => entry.id === selectedId) || (phones.length === 1 ? phones[0] : void 0);
  const simulatorReport = report?.simulator;
  const simulatorTargets = simulatorReport?.targets || [];
  const selectedSimulator = simulatorTargets.find((entry) => entry.serial === simulatorChoice)?.serial || simulatorReport?.target?.serial || "";
  const harmonyReport = report?.harmony;
  const harmonyTargets = harmonyReport?.targets || [];
  const selectedHarmony = harmonyTargets.find((entry) => entry.serial === harmonyChoice)?.serial || harmonyReport?.target?.serial || "";
  function installOption(action, available, status) {
    if (available) return /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", disabled: busy, onClick: () => onAction(action) }, t(action === "goIos" ? "setup.installGoIos" : action === "axe" ? "setup.installAxe" : "setup.installFfmpeg"));
    if (status === "optional" || status === "outdated") return /* @__PURE__ */ import_react6.default.createElement(Guide, { name: action }, t("setup.download"));
  }
  function recheck({ harmonyTarget = selectedHarmony, simulatorTarget = selectedSimulator } = {}) {
    const options = {};
    if (harmonyTarget) options.harmonyTarget = harmonyTarget;
    if (simulatorTarget) options.simulatorTarget = simulatorTarget;
    onCheck(Object.keys(options).length ? options : void 0);
  }
  return /* @__PURE__ */ import_react6.default.createElement("section", { className: "mdp-setup", "aria-label": t("setup.title") }, /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-header" }, /* @__PURE__ */ import_react6.default.createElement("h3", null, t("setup.title")), /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", variant: "ghost", disabled: busy, onClick: () => recheck() }, t("setup.recheck")), /* @__PURE__ */ import_react6.default.createElement(
    import_dsh_client_ui_primitives4.Button,
    {
      size: "sm",
      className: "mdp-icon-button",
      "aria-label": t("setup.close"),
      icon: /* @__PURE__ */ import_react6.default.createElement(CloseIcon, { size: 14 }),
      onClick: onClose
    }
  )), /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-tabs", role: "group", "aria-label": t("setup.platformAria") }, /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", "aria-pressed": android, onClick: () => setKind("android") }, "Android"), /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", "aria-pressed": ios, onClick: () => setKind("ios") }, "iPhone"), (!report || simulatorReport) && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", "aria-pressed": simulator, onClick: () => setKind("simulator") }, t("setup.simulatorTab")), /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", "aria-pressed": harmony, onClick: () => setKind("harmony") }, t("setup.harmonyTab"))), job && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-setup-progress", role: "status" }, /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.StateDot, { state: "ongoing", size: 12 }), t(actionProgress[job] || "setup.checking")), error && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-setup-error", role: "alert" }, localizeMessage(error, t)), notice && ios && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-setup-progress", role: "status" }, /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.StateDot, { state: "done", size: 8 }), notice), !report ? !error && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-status", role: "status" }, t("setup.checking")) : android ? /* @__PURE__ */ import_react6.default.createElement(import_react6.default.Fragment, null, /* @__PURE__ */ import_react6.default.createElement("ul", { className: "mdp-setup-checks" }, /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: "Android SDK Platform-Tools",
      status: report.android.adb,
      t,
      action: !report.android.canInstall && report.android.adb === "missing" ? /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "adb" }, t("setup.download")) : null
    }
  ), /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: t("setup.scrcpyServer"),
      status: report.android.scrcpy,
      t,
      action: !report.android.canInstall && report.android.scrcpy === "missing" ? /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "scrcpy" }, t("setup.download")) : null
    }
  )), /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-actions" }, report.android.canInstall && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", variant: "primary", disabled: busy, onClick: () => onAction("android") }, t("setup.installAndroid")), windows && !androidReady && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", disabled: busy, onClick: () => onAction("androidDrivers") }, t("setup.openDrivers"))), !androidReady && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-status" }, t("setup.androidUsb")), windows && !androidReady && /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "drivers" }, t("setup.oemDrivers"))) : ios ? /* @__PURE__ */ import_react6.default.createElement(import_react6.default.Fragment, null, /* @__PURE__ */ import_react6.default.createElement("ul", { className: "mdp-setup-checks" }, /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: t("setup.iosTools"),
      status: report.ios.tool,
      t,
      action: !report.ios.canInstall && report.ios.tool !== "managed" && report.ios.tool !== "existing" ? /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "ios" }, t("setup.download")) : null
    }
  )), /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-actions" }, report.ios.canInstall && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", variant: "primary", disabled: busy, onClick: () => onAction("ios") }, t("setup.installIos")), report.ios.canMount && /* @__PURE__ */ import_react6.default.createElement(import_react6.default.Fragment, null, phones.length > 1 && /* @__PURE__ */ import_react6.default.createElement(
    "select",
    {
      "aria-label": t("setup.chooseIphone"),
      value: phone?.id || "",
      disabled: busy,
      onChange: (event) => setPhoneChoice(event.target.value)
    },
    /* @__PURE__ */ import_react6.default.createElement("option", { value: "", disabled: true }, t("setup.chooseIphone")),
    phones.map((entry) => /* @__PURE__ */ import_react6.default.createElement("option", { value: entry.id, key: entry.id }, displayDeviceName(entry, t), " \xB7 ", entry.serial.slice(-6)))
  ), /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", variant: "primary", disabled: busy || !phone, onClick: () => onAction("mount", phone.id) }, t("setup.prepareIphone"))), windows && phones.length === 0 && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", disabled: busy, onClick: () => onAction("appleDevices") }, t("setup.openAppleDevices"))), !notice && /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-status" }, t(phones.length ? "setup.iosDeveloperMode" : "setup.iosUsb")), /* @__PURE__ */ import_react6.default.createElement("ul", { className: "mdp-setup-checks" }, /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: t("setup.goIos"),
      status: report.ios.goIos,
      t,
      action: installOption("goIos", report.ios.canInstallGoIos, report.ios.goIos)
    }
  ), /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: t("setup.ffmpeg"),
      status: report.ios.ffmpeg,
      t,
      action: installOption("ffmpeg", report.ios.canInstallFfmpeg, report.ios.ffmpeg)
    }
  ))) : simulator && simulatorReport ? /* @__PURE__ */ import_react6.default.createElement(import_react6.default.Fragment, null, (simulatorTargets.length > 1 || simulatorReport.canInstallAxe) && /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-actions" }, simulatorTargets.length > 1 && /* @__PURE__ */ import_react6.default.createElement(
    "select",
    {
      "aria-label": t("setup.chooseSimulator"),
      value: selectedSimulator,
      disabled: busy,
      onChange: (event) => {
        const next = event.target.value;
        setSimulatorChoice(next);
        recheck({ simulatorTarget: next });
      }
    },
    simulatorTargets.map((entry) => /* @__PURE__ */ import_react6.default.createElement("option", { value: entry.serial, key: entry.serial }, displayDeviceName({ ...entry, simulator: true }, t), entry.version ? " \xB7 iOS " + entry.version : ""))
  ), simulatorReport.canInstallAxe && /* @__PURE__ */ import_react6.default.createElement(import_dsh_client_ui_primitives4.Button, { size: "sm", variant: "primary", disabled: busy, onClick: () => onAction("axe") }, t("setup.installAxe"))), /* @__PURE__ */ import_react6.default.createElement("ul", { className: "mdp-setup-checks" }, /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorSimctl"), status: simulatorReport.simctl, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorDevice"), status: simulatorReport.device, t }), simulatorReport.stream && /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorStream"), status: simulatorReport.stream, t }), /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: simulatorReport.axeVersion ? `${t("setup.simulatorAxe")} (${simulatorReport.axeVersion})` : t("setup.simulatorAxe"),
      status: simulatorReport.axe,
      t,
      action: !simulatorReport.canInstallAxe && simulatorReport.axe === "optional" ? /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "axe" }, t("setup.download")) : null
    }
  ), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorSnapshot"), status: simulatorReport.capabilities.snapshot, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorInput"), status: simulatorReport.capabilities.input, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorLayout"), status: simulatorReport.capabilities.layout, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.simulatorFiles"), status: simulatorReport.capabilities.files, t })), /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-status" }, simulatorReport.simctl === "missing" ? t("setup.simulatorMissingSimctl") : simulatorReport.device === "pending" ? t("setup.simulatorBootHint") : simulatorReport.axe === "optional" ? t(simulatorReport.capabilities.input === "existing" ? "setup.simulatorNative" : "setup.simulatorInstallAxeHint", { device: simulatorDeviceLabel(simulatorReport.target, simulatorReport.details, t) }) : t("setup.simulatorDetected", { device: simulatorDeviceLabel(simulatorReport.target, simulatorReport.details, t) }))) : harmony && harmonyReport ? /* @__PURE__ */ import_react6.default.createElement(import_react6.default.Fragment, null, harmonyTargets.length > 1 && /* @__PURE__ */ import_react6.default.createElement("div", { className: "mdp-setup-actions" }, /* @__PURE__ */ import_react6.default.createElement(
    "select",
    {
      "aria-label": t("setup.chooseHarmony"),
      value: selectedHarmony,
      disabled: busy,
      onChange: (event) => {
        const next = event.target.value;
        setHarmonyChoice(next);
        recheck({ harmonyTarget: next });
      }
    },
    harmonyTargets.map((entry) => /* @__PURE__ */ import_react6.default.createElement("option", { value: entry.serial, key: entry.serial }, entry.serial, entry.transport ? " \xB7 " + entry.transport.toUpperCase() : ""))
  )), /* @__PURE__ */ import_react6.default.createElement("ul", { className: "mdp-setup-checks" }, /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: harmonyReport.version ? `${t("setup.harmonyHdc")} (${harmonyReport.version})` : t("setup.harmonyHdc"),
      status: harmonyReport.hdc,
      t,
      action: harmonyReport.hdc === "missing" ? /* @__PURE__ */ import_react6.default.createElement(Guide, { name: "harmony" }, t("setup.download")) : null
    }
  ), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyDevice"), status: harmonyReport.device, t }), /* @__PURE__ */ import_react6.default.createElement(
    Requirement,
    {
      name: harmonyReport.details?.snapshotMethod ? t("setup.harmonySnapshotMethod", { method: harmonyReport.details.snapshotMethod }) : t("setup.harmonySnapshot"),
      status: harmonyReport.capabilities.snapshot,
      t
    }
  ), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyUiInput"), status: harmonyReport.capabilities.uiInput, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyDumpLayout"), status: harmonyReport.capabilities.dumpLayout, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyFiles"), status: harmonyReport.capabilities.files, t }), harmonyReport.stream && /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyStream"), status: harmonyReport.stream, t }), /* @__PURE__ */ import_react6.default.createElement(Requirement, { name: t("setup.harmonyFport"), status: harmonyReport.fport, t })), /* @__PURE__ */ import_react6.default.createElement("p", { className: "mdp-status" }, harmonyReport.hdc === "missing" ? t("setup.harmonyMissingHdc") : harmonyReport.device === "unauthorized" ? t("setup.harmonyUnauthorized") : harmonyReport.device === "offline" ? t("setup.harmonyOffline") : harmonyReport.device === "pending" ? t("setup.harmonyConnectDevice") : harmonyDeviceSummary(harmonyReport, t))) : null);
}

// src/client/style.js
var style = `
[data-mobile-preview-glyph][data-accent] { color: light-dark(#087e70, #69d8c2); }

.mdp-panel {
  --mdp-base: var(--dsw-alias-bg-base);
  --mdp-layer: var(--dsw-alias-bg-layer-1);
  --mdp-line: var(--dsw-alias-border-l2);
  --mdp-muted: var(--dsw-alias-label-tertiary);
  --mdp-accent: var(--dsw-alias-state-business-primary);
  --mdp-tint: color-mix(in srgb, var(--mdp-accent) 10%, var(--mdp-base));
  --mdp-stage: color-mix(in srgb, var(--dsw-alias-bg-module-platform) 74%, var(--mdp-base));
  --mdp-inset: 10px;

  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--mdp-base);
  font: var(--dsw-font-xxs-12);
  container: mdp-panel / inline-size;
}

.mdp-panel *, .mdp-panel { box-sizing: border-box; }

.mdp-setup {
  display: grid;
  flex: none;
  gap: 8px;
  max-height: min(54vh, 390px);
  margin: 0 var(--mdp-inset) 8px;
  padding: 9px 10px;
  overflow: auto;
  background: var(--mdp-layer);
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-md);
}

.mdp-setup-header, .mdp-setup-tabs, .mdp-setup-progress, .mdp-setup-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.mdp-setup-header h3 { flex: 1 0 auto; margin: 0; font: var(--dsw-font-xs-13); font-weight: 600; }
.mdp-setup-tabs button[aria-pressed=true] { color: var(--mdp-accent); background: var(--mdp-tint); }
.mdp-setup-checks { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.mdp-setup-checks li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 3px 8px; }
.mdp-setup-state { display: inline-flex; align-items: center; gap: 5px; color: var(--mdp-muted); }
.mdp-setup-actions:empty { display: none; }
.mdp-setup-actions select {
  max-width: 100%;
  padding: 4px 6px;
  font: inherit;
  color: inherit;
  background: var(--mdp-base);
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-sm);
}
.mdp-setup p { margin: 0; }
.mdp-setup-error { color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
.mdp-setup a { color: var(--mdp-accent); text-decoration: underline; text-underline-offset: 2px; }

.mdp-toolbar, .mdp-actionbar, .mdp-textbar {
  display: flex;
  flex: none;
  gap: 6px;
  align-items: center;
  min-width: 0;
}

.mdp-toolbar {
  padding: 6px var(--mdp-inset) 5px;
}

.mdp-toolbar .mdp-disconnect { color: var(--dsw-alias-label-secondary); }

.mdp-device-picker {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
}

.mdp-panel .mdp-device-trigger {
  --dsh-button-outline-color: var(--dsw-alias-border-l4);
  width: 100%;
  height: 30px;
  min-width: 0;
  justify-content: start;
  gap: 6px;
  padding-inline: 10px;
  background: var(--dsw-alias-bg-layer-3);
  font: var(--dsw-font-xs-13);
  text-align: start;
}

.mdp-device-trigger[aria-expanded=true]:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
}

.mdp-panel .mdp-device-trigger:disabled { opacity: 1; cursor: default; }
.mdp-device-trigger:disabled .mdp-device-chevron { visibility: hidden; }
.mdp-device-icon, .mdp-device-chevron { flex: none; color: var(--dsw-alias-menu-icon); }
.mdp-title-icon { flex: none; color: var(--mdp-muted); }

.mdp-device-menu[role=menu] {
  width: min(anchor-size(width), calc(100vw - 24px));
  max-width: calc(100vw - 24px);
}

.mdp-device-line {
  container: mdp-device-line / inline-size;
  display: flex;
  flex: 1 1 auto;
  gap: 6px;
  min-width: 0;
  align-items: center;
}

.mdp-device-name, .mdp-device-detail, .mdp-layout-hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mdp-device-detail, .mdp-device-state {
  color: var(--dsw-alias-label-secondary);
  font: var(--dsw-font-xxxs-11);
}

.mdp-device-detail { max-width: 48%; }

@container mdp-device-line (max-width: 180px) {
  .mdp-device-detail[data-has-tail=true] { flex: none; max-width: none; }
  .mdp-device-detail[data-has-tail=true] > :is(.mdp-device-system, .mdp-device-tail-label) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}

.mdp-device-state {
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
  margin-inline-start: auto;
  white-space: nowrap;
}

button.mdp-icon-button {
  flex: none;
  width: 26px;
  height: 26px;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  -webkit-app-region: no-drag;
}

button.mdp-composer-button {
  height: 24px;
  padding-inline: 5px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}

.mdp-actionbar {
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 6px;
  padding: 0 var(--mdp-inset) 6px;
}

.mdp-context-actions, .mdp-connect-actions, .mdp-footer-actions {
  display: flex;
  flex: none;
  gap: 3px;
  align-items: center;
}

.mdp-device-buttons {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 1px;
  padding: 1px 2px;
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-md);
  background: var(--mdp-stage);
}

.mdp-device-buttons .mdp-icon-button {
  width: 24px;
  height: 24px;
}

.mdp-panel .mdp-recording {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.mdp-file-size {
  color: var(--dsw-alias-label-secondary);
  font: var(--dsw-font-xxxs-11);
  white-space: nowrap;
}

.mdp-files {
  display: flex;
  flex: none;
  flex-direction: column;
  max-height: min(35vh, 248px);
  margin: 0 var(--mdp-inset) 8px;
  overflow: hidden;
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-md);
  background: var(--mdp-layer);
}

.mdp-files-header {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 4px 6px 4px 10px;
  border-bottom: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
}

.mdp-files-header h3 {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  margin: 0;
  font: var(--dsw-font-xs-13);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mdp-file-list {
  min-height: 0;
  overflow: auto;
  padding: 4px 6px;
  margin: 0;
  list-style: none;
}

.mdp-file-list li {
  display: flex;
  min-width: 0;
  min-height: 29px;
  align-items: center;
  gap: 8px;
}

.mdp-files .mdp-file-label {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  padding-inline: 8px;
  font: var(--dsw-font-xxs-12);
  text-align: start;
}

.mdp-file-label > svg, .mdp-file-size { flex: none; }

.mdp-file-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mdp-files-message {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 6px 10px;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-secondary);
}
.mdp-files-message[role=alert] { color: var(--dsw-alias-state-error-primary); }

.mdp-annotation-toggle, .mdp-context-actions > button { white-space: nowrap; }

.mdp-grid-toggle[aria-pressed=true] {
  color: var(--mdp-accent);
  background: var(--mdp-tint);
}

.mdp-workspace {
  display: grid;
  flex: 1 1 0;
  grid-template: minmax(140px, 1fr) / minmax(0, 1fr);
  gap: 10px;
  min-width: 0;
  min-height: 0;
  padding: 0 var(--mdp-inset) 8px;
  overflow: auto;
}

.mdp-workspace[data-marking=true] {
  grid-template-rows: minmax(176px, 1fr) auto;
}

@container mdp-panel (min-width: 565px) {
  .mdp-workspace[data-marking=true] {
    grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(210px, 35%);
  }
  .mdp-workspace > .mdp-inspector { max-height: none; }
}

.mdp-viewport, .mdp-inspector {
  display: grid;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-lg);
}

.mdp-viewport {
  position: relative;
  grid-template-rows: minmax(0, 1fr) auto;
  background: var(--mdp-stage);
}

.mdp-stage {
  display: grid;
  min-width: 0;
  min-height: 0;
  place-items: center;
  padding: clamp(6px, 2cqw, 12px);
  background: radial-gradient(ellipse at 50% 12%, color-mix(in srgb, var(--mdp-layer) 65%, transparent), transparent 75%);
  container-type: size;
}

.mdp-placeholder {
  display: grid;
  justify-items: center;
  gap: 9px;
  max-width: 225px;
  padding: 10px;
  color: var(--mdp-muted);
  text-align: center;
}

.mdp-placeholder-icon {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  color: var(--mdp-accent);
  background: var(--mdp-tint);
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-md);
}

.mdp-placeholder strong {
  color: var(--dsw-alias-label-primary);
  font: var(--dsw-font-xs-13);
  font-weight: 600;
}

.mdp-connect-actions { gap: 6px; flex-wrap: wrap; justify-content: center; }
.mdp-connect-actions button { min-height: 30px; padding-inline: 13px; }

.mdp-frame {
  position: relative;
  min-width: 0;
  border-radius: var(--dsw-radius-sm);
}

.mdp-surface {
  display: block;
  max-width: 100cqw;
  max-height: 100cqh;
  width: auto;
  height: auto;
  color: var(--mdp-accent);
  border-radius: inherit;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-bg-mask-1) 55%, transparent),
    0 6px 22px color-mix(in srgb, var(--dsw-alias-bg-mask-2) 80%, transparent);
  touch-action: none;
}

.mdp-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  pointer-events: none;
}

.mdp-workspace[data-marking=true] .mdp-surface { cursor: crosshair; }
.mdp-surface[data-interactive=true] { cursor: pointer; }
.mdp-surface:focus-visible {
  outline: 1px solid var(--mdp-accent);
  outline-offset: 3px;
}

.mdp-canvas-caption {
  display: grid;
  min-width: 0;
  min-height: 29px;
  align-content: center;
  padding: 5px 10px;
  color: var(--mdp-muted);
  background: color-mix(in srgb, var(--mdp-layer) 74%, var(--mdp-stage));
  border-top: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  font: var(--dsw-font-xxxs-11);
}

.mdp-inspector {
  grid-template-rows: auto minmax(0, 1fr) auto;
  max-height: min(41vh, 288px);
  background: var(--mdp-base);
}

.mdp-inspector-header {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 9px 11px 7px;
}

.mdp-inspector-header h3 {
  margin: 0;
  font: var(--dsw-font-xs-13);
  font-weight: 600;
}

.mdp-inspector-header > span {
  min-width: 17px;
  padding: 1px 4px;
  color: var(--mdp-muted);
  background: var(--mdp-stage);
  border-radius: 999px;
  text-align: center;
  font: var(--dsw-font-xxxs-11);
}

.mdp-inspector-scroll {
  min-height: 0;
  padding: 2px 8px 8px;
  overflow: auto;
  scrollbar-gutter: stable;
}

.mdp-inspector-empty {
  display: flex;
  gap: 7px;
  align-items: center;
  min-height: 44px;
  margin: 2px 3px;
  padding: 6px 7px;
  color: var(--mdp-muted);
}

.mdp-inspector-empty svg { flex: none; }

.mdp-annotations {
  display: grid;
  gap: 7px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mdp-annotation {
  min-width: 0;
  padding: 2px 6px 4px;
  background: var(--mdp-layer);
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-sm);
}

.mdp-annotation[data-selected=true] {
  border-color: color-mix(in srgb, var(--mdp-accent) 45%, var(--mdp-line));
  background: color-mix(in srgb, var(--mdp-tint) 42%, var(--mdp-layer));
}

.mdp-annotation-heading {
  display: flex;
  gap: 6px;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
}

.mdp-annotation-heading .mdp-layout-hint { flex: 1 1 0; }
.mdp-annotation-heading .mdp-icon-button { width: 24px; height: 24px; }

.mdp-marker {
  display: grid;
  flex: none;
  width: 19px;
  height: 19px;
  place-items: center;
  padding: 0;
  color: var(--mdp-accent);
  background: var(--mdp-tint);
  border: 0;
  border-radius: 999px;
  font: var(--dsw-font-xxxs-11);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.mdp-annotation-note {
  display: -webkit-box;
  margin: 3px 4px 4px;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.mdp-note-popup {
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l2);
  position: absolute;
  z-index: 2;
  top: 8px;
  left: 8px;
  display: grid;
  gap: 6px;
  width: min(305px, calc(100% - 16px));
  max-height: calc(100% - 16px);
  padding: 7px 8px 8px;
  overflow: auto;
  background: var(--dsw-alias-bg-layer-2);
  border-radius: var(--dsw-radius-md);
  box-shadow: var(--dsw-elevation-prominent);
}

.mdp-note-popup-header, .mdp-note-popup-footer {
  display: flex;
  gap: 6px;
  align-items: center;
}

.mdp-note-popup-header strong {
  flex: 1 1 auto;
  overflow: hidden;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mdp-note-popup-input {
  min-width: 0;
  min-height: 44px;
  padding: 6px 8px;
  color: inherit;
  font: inherit;
  background: var(--mdp-base);
  border: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
  border-radius: var(--dsw-radius-sm);
  resize: none;
}

.mdp-note-popup-input::placeholder { color: var(--dsw-alias-label-dimmed); }
.mdp-note-popup-input:focus { border-color: var(--mdp-accent); outline: none; }
.mdp-note-popup-footer { justify-content: flex-end; }
.mdp-note-popup-error { color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }

.mdp-textbar {
  margin: 0 var(--mdp-inset) 8px;
}

.mdp-text { flex: 1 1 auto; min-width: 0; min-height: 28px; }

.mdp-footer {
  display: grid;
  gap: 5px;
  padding: 7px 8px;
  border-top: var(--dsh-hairline-width, .5px) solid var(--mdp-line);
}

.mdp-footer-actions { justify-content: flex-end; }

.mdp-feedback, .mdp-notice {
  display: flex;
  flex: none;
  gap: 6px;
  align-items: start;
  margin: 0 var(--mdp-inset) 8px;
  padding: 6px 8px;
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  border-radius: var(--dsw-radius-sm);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.mdp-feedback svg { flex: none; }
.mdp-notice { color: var(--mdp-muted); background: var(--mdp-stage); }
.mdp-status { margin-block: 0; color: var(--mdp-muted); }
`;

// src/packets.js
var ByteReader = class {
  constructor(iterable) {
    this.source = iterable[Symbol.asyncIterator]();
    this.pending = new Uint8Array();
  }
  async read(size, allowEnd = false) {
    if (!Number.isInteger(size) || size < 0 || size > 16 * 1024 * 1024) {
      throw new Error("\u89C6\u9891\u6570\u636E\u957F\u5EA6\u65E0\u6548\u3002");
    }
    if (this.pending.length >= size) {
      const result = this.pending.subarray(0, size);
      this.pending = this.pending.subarray(size);
      return result;
    }
    const target = new Uint8Array(size);
    let count = 0;
    while (count < size) {
      if (this.pending.length === 0) {
        const chunk = await this.source.next();
        if (chunk.done) {
          if (allowEnd && count === 0) return null;
          throw new Error("\u89C6\u9891\u6D41\u63D0\u524D\u5173\u95ED\u3002");
        }
        this.pending = chunk.value;
        continue;
      }
      const length = Math.min(size - count, this.pending.length);
      target.set(this.pending.subarray(0, length), count);
      this.pending = this.pending.subarray(length);
      count += length;
    }
    return target;
  }
  async close() {
    await this.source.return?.();
  }
};
var asView = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
async function* coreDevicePackets(reader) {
  for (let header; header = await reader.read(4, true); ) {
    const size = asView(header).getUint32(0);
    if (size < 1) throw new Error("iPhone \u89C6\u9891\u5305\u957F\u5EA6\u65E0\u6548\u3002");
    const packet = await reader.read(size);
    yield { type: packet[0], data: packet.subarray(1) };
  }
}
async function* imageStreamPackets(reader) {
  for (let header; header = await reader.read(4, true); ) {
    const size = asView(header).getUint32(0);
    if (size < 4) throw new Error("\u89C6\u9891\u6570\u636E\u957F\u5EA6\u65E0\u6548\u3002");
    yield await reader.read(size);
  }
}

// src/client/video.js
function appendBytes(first, second) {
  const data = new Uint8Array(first.length + second.length);
  data.set(first);
  data.set(second, first.length);
  return data;
}
function avcCodec(config, t = defaultT) {
  for (let i = 0; i + 6 < config.length; i++) {
    if (config[i] !== 0 || config[i + 1] !== 0 || config[i + 2] !== 1) continue;
    if ((config[i + 3] & 31) !== 7) continue;
    const signature = [...config.subarray(i + 4, i + 7)].map((n) => n.toString(16).padStart(2, "0")).join("");
    return "avc1." + signature;
  }
  throw new Error(t("error.scrcpyBadConfig"));
}
function decoderFor(paint, onError, t) {
  let decoder;
  let needsKey = true;
  return {
    async configure(config) {
      if (decoder && decoder.state !== "closed") decoder.close();
      decoder = void 0;
      needsKey = true;
      if (!globalThis.VideoDecoder) throw new Error(t("error.noWebCodecs"));
      const { supported } = await VideoDecoder.isConfigSupported(config);
      if (!supported) return false;
      decoder = new VideoDecoder({
        output(frame) {
          try {
            paint(frame);
          } finally {
            frame.close();
          }
        },
        error: onError
      });
      decoder.configure(config);
      return true;
    },
    push(data, key, timestamp) {
      if (!decoder || decoder.state !== "configured") return;
      if (decoder.decodeQueueSize > 24 && !key) {
        needsKey = true;
        return;
      }
      if (needsKey && !key) return;
      needsKey = false;
      decoder.decode(new EncodedVideoChunk({ type: key ? "key" : "delta", timestamp, data }));
    },
    close() {
      if (decoder && decoder.state !== "closed") decoder.close();
    }
  };
}
async function androidVideo(reader, output, onFormat, t) {
  const name2 = new TextDecoder().decode(await reader.read(4));
  if (name2 !== "h264") throw new Error(t("error.scrcpyNotH264"));
  let width, height, config;
  for (let header; header = await reader.read(12, true); ) {
    const view = asView(header);
    if (header[0] & 128) {
      width = view.getUint32(4);
      height = view.getUint32(8);
      config = void 0;
      onFormat({ width, height, rotation: 0 });
      continue;
    }
    const data = await reader.read(view.getUint32(8));
    if (header[0] & 64) {
      config = data;
      if (!await output.configure({ codec: avcCodec(data, t), optimizeForLatency: true })) {
        throw new Error(t("error.androidDecodeFailed"));
      }
      continue;
    }
    if (!config) continue;
    const key = !!(header[0] & 32);
    const timestamp = Number(view.getBigUint64(0) & (1n << 61n) - 1n);
    output.push(key ? appendBytes(config, data) : data, key, timestamp);
  }
}
function hevcConfig(settings) {
  return {
    codec: settings.codec,
    description: Uint8Array.from(atob(settings.description), (char) => char.charCodeAt(0)),
    optimizeForLatency: true
  };
}
function formatFor(settings) {
  return {
    width: settings.display?.width,
    height: settings.display?.height,
    rotation: Number(settings.display?.rotation ?? 0)
  };
}
async function iphoneVideo(reader, output, onFormat, initialConfig, t) {
  let timestamp = 0;
  let config = initialConfig;
  for await (const { type, data } of coreDevicePackets(reader)) {
    if (type === 3) {
      const settings = JSON.parse(new TextDecoder().decode(data));
      config = hevcConfig(settings);
      if (!await output.configure(config)) throw new Error(t("error.hevcUnsupported"));
      onFormat(formatFor(settings));
    } else if (type === 4) {
      onFormat({ rotation: JSON.parse(new TextDecoder().decode(data)).rotation });
    } else if (type === 5) {
      if (JSON.parse(new TextDecoder().decode(data)).disconnected) throw new Error(t("error.iphoneDisconnected"));
    } else if (type === 0 || type === 1 || type === 2) {
      if (type === 2 && !await output.configure(config)) throw new Error(t("error.hevcUnsupported"));
      output.push(data, type !== 1, timestamp);
      timestamp += 16667;
    }
  }
}
async function codecSettings(request2, path, signal, t) {
  for (let i = 0; i < 5; i++) {
    const response = await request2(path + "/codec", { signal });
    if (response.ok) return response.json();
    await response.body?.cancel();
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(t("error.iphoneNoCodec"));
}
var AVC_MP4 = 'video/mp4; codecs="avc1.42C02A"';
async function mp4Video(request2, path, signal, paint, fault, t) {
  if (!globalThis.MediaSource?.isTypeSupported(AVC_MP4)) throw new Error(t("error.mp4Unsupported"));
  const response = await request2(path + "/mp4", { signal });
  if (!response.ok) throw new Error((await response.json()).error);
  const media = new MediaSource();
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  const url = URL.createObjectURL(media);
  let frameRequest;
  function draw() {
    if (signal.aborted) return;
    paint(video);
    frameRequest = video.requestVideoFrameCallback(draw);
  }
  const abort = () => video.pause();
  signal.addEventListener("abort", abort, { once: true });
  try {
    let update = function(change) {
      return new Promise((resolve, reject) => {
        signal.throwIfAborted();
        const abortUpdate = () => reject(signal.reason);
        signal.addEventListener("abort", abortUpdate, { once: true });
        buffer.addEventListener("updateend", () => {
          signal.removeEventListener("abort", abortUpdate);
          resolve();
        }, { once: true, signal });
        change();
      });
    };
    const ready = new Promise((resolve, reject) => {
      media.addEventListener("sourceopen", resolve, { once: true, signal });
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    video.src = url;
    await ready;
    const buffer = media.addSourceBuffer(AVC_MP4);
    video.play().catch((error) => {
      if (!signal.aborted) fault(error);
    });
    frameRequest = video.requestVideoFrameCallback(draw);
    for await (const bytes of response.body) {
      if (buffer.buffered.length && video.currentTime - buffer.buffered.start(0) > 12) {
        await update(() => buffer.remove(buffer.buffered.start(0), video.currentTime - 5));
      }
      await update(() => buffer.appendBuffer(bytes));
      const end = buffer.buffered.length ? buffer.buffered.end(buffer.buffered.length - 1) : 0;
      if (end - video.currentTime > 0.8) video.currentTime = end - 0.18;
    }
  } finally {
    signal.removeEventListener("abort", abort);
    if (frameRequest !== void 0) video.cancelVideoFrameCallback(frameRequest);
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
    await response.body?.cancel().catch(() => {
    });
  }
}
async function imageStream(reader, paint, onFormat, signal) {
  let width = 0;
  let height = 0;
  let latest = null;
  let reading = true;
  let wake;
  let decodeError;
  const painter = (async () => {
    try {
      while (!signal.aborted) {
        if (!latest) {
          if (!reading) break;
          await new Promise((resolve) => {
            wake = resolve;
          });
          continue;
        }
        const data = latest;
        latest = null;
        const frame = await createImageBitmap(new Blob([data], { type: data[0] === 137 ? "image/png" : "image/jpeg" }));
        try {
          if (signal.aborted) break;
          if (frame.width !== width || frame.height !== height) {
            width = frame.width;
            height = frame.height;
            onFormat({ width, height, rotation: 0 });
          }
          paint(frame);
        } finally {
          frame.close();
        }
      }
    } catch (error) {
      decodeError = error;
    }
  })();
  try {
    for await (const data of imageStreamPackets(reader)) {
      if (signal.aborted || decodeError) break;
      latest = data;
      const notify = wake;
      wake = void 0;
      notify?.();
    }
  } finally {
    reading = false;
    const notify = wake;
    wake = void 0;
    notify?.();
    await painter;
  }
  if (decodeError && !signal.aborted) throw decodeError;
}
async function monitorVideo(info, request2, signal, paint, onFormat, onError, t = defaultT) {
  const path = "/sessions/" + info.id;
  if (info.mode === "harmony-stream" || info.mode === "iphone-stream") {
    const response = await request2(path + "/video", { signal });
    if (!response.ok) throw new Error((await response.json()).error);
    const reader = new ByteReader(response.body);
    try {
      await imageStream(reader, paint, onFormat, signal);
    } finally {
      await reader.close();
    }
    return;
  }
  const decoder = decoderFor(paint, onError, t);
  let initialConfig;
  try {
    if (info.mode === "coredevice") {
      const settings = await codecSettings(request2, path, signal, t);
      onFormat(formatFor(settings));
      initialConfig = hevcConfig(settings);
      if (!globalThis.VideoDecoder || !await decoder.configure(initialConfig)) {
        if (!info.h264Fallback) throw new Error(t("error.hevcNeedsFfmpeg"));
        return await mp4Video(request2, path, signal, paint, onError, t);
      }
    }
    const response = await request2(path + "/video", { signal });
    if (!response.ok) throw new Error((await response.json()).error);
    const reader = new ByteReader(response.body);
    try {
      if (info.mode === "scrcpy" || info.mode === "simulator-stream") await androidVideo(reader, decoder, onFormat, t);
      else await iphoneVideo(reader, decoder, onFormat, initialConfig, t);
    } finally {
      await reader.close();
    }
  } finally {
    decoder.close();
  }
}

// src/client/index.jsx
var PACKAGE = "dsh-mobile-dev-preview";
var KIND = "mobile-dev-preview";
var API = "/api/mobile-dev-preview";
var SNAPSHOT_MODES = /* @__PURE__ */ new Set(["snapshot", "wda", "simulator", "harmony", "iphone-refresh"]);
var REFRESHING_SNAPSHOTS = /* @__PURE__ */ new Set(["wda", "simulator", "harmony", "iphone-refresh"]);
var name = KIND;
var inject = ["slots", "locale", "sidebarRight", "sidebarRightTabs", "conversation"];
async function request(path, options = {}) {
  const headers = { "x-dsh-mobile-preview": "1" };
  if (options.body !== void 0) headers["content-type"] = "application/json";
  return fetch(API + path, { ...options, headers });
}
async function json(path, options, t = defaultT) {
  const response = await request(path, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(result.error || t("error.serviceStatus", { status: response.status })), { status: response.status });
  }
  return result;
}
var post = (path, data, options, t) => json(path, { method: "POST", body: JSON.stringify(data), ...options }, t);
var remove = async (info) => {
  if (info) await json("/sessions/" + info.id, {
    method: "DELETE",
    keepalive: true,
    signal: AbortSignal.timeout(5e3)
  }).catch(() => {
  });
};
function deviceDetail(device, devices, t = defaultT) {
  const platform = device.platform === "android" ? "Android" : device.platform === "harmony" ? "HarmonyOS" : "iOS";
  const duplicate = devices.some((other) => other.id !== device.id && other.platform === device.platform && other.name === device.name);
  const system = [platform, device.version].filter(Boolean).join(" \xB7 ");
  const tail = duplicate ? device.serial.slice(-6) : "";
  return { system, tail, label: tail ? t("device.tailLabel", { system, tail }) : system };
}
function deviceStatus(device, connectedId, t = defaultT) {
  if (device.id === connectedId) return { label: t("device.status.connected"), state: "done" };
  if (device.state === "unauthorized") return { label: t("device.status.unauthorized"), state: "warning" };
  if (device.state !== "device") return { label: device.state === "offline" ? t("device.status.offline") : t("device.status.notReady"), state: "idle" };
}
function ToolButton({ label, icon, ...props }) {
  return /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.Tooltip, { label, side: "bottom", delayMs: 450, portal: true }, /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.Button, { size: "sm", className: "mdp-icon-button", "aria-label": label, icon, ...props }));
}
var NAV_ICONS = {
  Back: /* @__PURE__ */ import_react7.default.createElement(BackIcon, { size: 14 }),
  Home: /* @__PURE__ */ import_react7.default.createElement(HomeIcon, { size: 14 }),
  Menu: /* @__PURE__ */ import_react7.default.createElement(MenuIcon, { size: 14 }),
  RecentApps: /* @__PURE__ */ import_react7.default.createElement(RecentAppsIcon, { size: 14 })
};
function DeviceButtons({ buttons, onPress, t = defaultT }) {
  const [open, setOpen] = (0, import_react7.useState)(false);
  const navigation = buttons.filter((key) => Object.hasOwn(NAV_ICONS, key));
  const hardware = buttons.filter((key) => !navigation.includes(key));
  const isMac = /^Mac/.test(navigator.platform);
  const modifiers = isMac ? ["\u2325", "\u21E7"] : ["Alt", "Shift"];
  const shortcutPrefix = isMac ? "\u2325\u21E7" : "Alt+Shift+";
  return /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-device-buttons", role: "group", "aria-label": t("buttons.group") }, navigation.map((key) => {
    const { hint } = deviceCommand(key);
    const label = t("key." + key);
    return /* @__PURE__ */ import_react7.default.createElement(
      ToolButton,
      {
        key,
        label: `${label} (${shortcutPrefix}${hint})`,
        "aria-label": label,
        "aria-keyshortcuts": "Alt+Shift+" + hint,
        icon: NAV_ICONS[key],
        onClick: () => onPress(key)
      }
    );
  }), !!hardware.length && /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Menu,
    {
      open,
      onClose: () => setOpen(false),
      onSelect: (key) => {
        setOpen(false);
        onPress(key);
      },
      portal: true,
      autoFocus: true,
      anchor: /* @__PURE__ */ import_react7.default.createElement(
        import_dsh_client_ui_primitives5.Button,
        {
          size: "sm",
          className: "mdp-icon-button",
          "aria-label": t("buttons.hardware"),
          title: t("buttons.hardware"),
          "aria-haspopup": "menu",
          "aria-expanded": open,
          icon: /* @__PURE__ */ import_react7.default.createElement(EllipsisIcon, { size: 14 }),
          onClick: () => setOpen(!open)
        }
      ),
      items: hardware.map((key) => {
        const { code, hint } = deviceCommand(key);
        return { id: key, label: t("key." + key), shortcut: {
          keys: [...modifiers, hint],
          aria: "Alt+Shift+" + (code.startsWith("Arrow") ? code : hint)
        } };
      })
    }
  ));
}
function DeviceState({ label, state }) {
  return /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-state" }, /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.StateDot, { state, size: state === "ongoing" ? 10 : 6 }), label);
}
function DeviceDetail({ system, tail, t = defaultT }) {
  return /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-detail", "data-has-tail": !!tail }, /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-system" }, system), tail && /* @__PURE__ */ import_react7.default.createElement(import_react7.default.Fragment, null, /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-tail-label" }, t("device.tail")), tail));
}
function DevicePicker({ devices, selected, choice, connectedId, disabled, marking, activity, activityState, onSelect, t = defaultT }) {
  const [open, setOpen] = (0, import_react7.useState)(false);
  const title = selected ? displayDeviceName(selected, t) : choice ? t("device.disconnected") : t("device.select");
  const identity = selected && deviceDetail(selected, devices, t);
  const description = [title, identity?.label, activity].filter(Boolean).join(" \xB7 ");
  const items = devices.map((device) => {
    const state = deviceStatus(device, connectedId, t);
    const detail = deviceDetail(device, devices, t);
    const name2 = displayDeviceName(device, t);
    return {
      id: device.id,
      disabled: device.state !== "device",
      icon: /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 14 }),
      label: /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-line", title: [name2, detail.label, state?.label].filter(Boolean).join(" \xB7 ") }, /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-name" }, name2), /* @__PURE__ */ import_react7.default.createElement(DeviceDetail, { ...detail, t }), state && /* @__PURE__ */ import_react7.default.createElement(DeviceState, { ...state }))
    };
  });
  return /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Menu,
    {
      className: "mdp-device-picker",
      listClassName: "mdp-device-menu",
      open: open && !disabled,
      onClose: () => setOpen(false),
      onSelect: (id) => {
        setOpen(false);
        onSelect(id);
      },
      selectedId: choice,
      portal: true,
      autoFocus: true,
      minWidthFromAnchor: true,
      maxVisibleRows: 5,
      items,
      anchor: /* @__PURE__ */ import_react7.default.createElement(
        import_dsh_client_ui_primitives5.Button,
        {
          variant: "outline",
          className: "mdp-device-trigger",
          "aria-label": t("device.select"),
          "aria-description": selected ? description : void 0,
          "aria-haspopup": "menu",
          "aria-expanded": open && !disabled,
          disabled,
          title: marking ? t("device.switchWhileMarking") : selected ? description : void 0,
          onClick: () => setOpen((value) => !value)
        },
        /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 14, className: "mdp-device-icon" }),
        /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-line" }, /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-device-name" }, title), identity && /* @__PURE__ */ import_react7.default.createElement(DeviceDetail, { ...identity, t }), activity && /* @__PURE__ */ import_react7.default.createElement(DeviceState, { label: activity, state: activityState })),
        /* @__PURE__ */ import_react7.default.createElement(ChevronDownIcon, { size: 12, className: "mdp-device-chevron" })
      )
    }
  );
}
var deviceHeading = (device, t = defaultT) => displayDeviceName(device, t) + (device.version ? " \xB7 " + (device.platform === "ios" ? "iOS " : "") + device.version : "");
var elementDetail = (mark) => mark.element && [mark.element.type, mark.element.identifier].filter(Boolean).join(" \xB7 ");
function annotationText(device, annotations, t = defaultT) {
  const heading = t("draft.heading", { device: deviceHeading(device, t) });
  return heading + "\n" + (annotations.length ? annotations.map((mark) => mark.id + ". " + (mark.note || t("draft.noNote")) + (mark.element ? "\n" + t("draft.elementLine", { element: elementDetail(mark) }) : "")).join("\n") : t("draft.emptyNotes"));
}
function addDraft(ctx, actions, sessionId, blob, device, mark, t = defaultT) {
  const conversation = ctx.conversation;
  if (typeof actions?.insertQuote !== "function" || typeof conversation.createDrafts !== "function" || typeof conversation.releaseDraftAttachments !== "function") {
    throw new Error(t("draft.composerUnavailable"));
  }
  const label = t("draft.label", { id: mark.id });
  const title = deviceHeading(device, t) + " \xB7 " + label;
  const body = mark.note || t("draft.defaultBody");
  const filename = "mobile-mark-" + mark.id + "-" + crypto.randomUUID().slice(0, 8) + ".png";
  const element = elementDetail(mark);
  const detail = [element, filename].filter(Boolean).join(" \xB7 ");
  const text = [title, t("draft.screenshotLine", { filename }), element && t("draft.elementPrefix", { element }), body].filter(Boolean).join("\n");
  const file = new File([blob], filename, { type: "image/png" });
  const drafts = conversation.createDrafts(sessionId, [file], false);
  const ids = drafts.map((draft) => draft.id);
  if (!actions.addAttachments(ids)) {
    conversation.releaseDraftAttachments(drafts);
    throw new Error(t("draft.submitting"));
  }
  try {
    if (!actions.insertQuote(text, { label, title, detail, body })) {
      throw new Error(t("draft.insertFailed"));
    }
  } catch (error) {
    for (const id of ids) actions.removeAttachment(id);
    conversation.releaseDraftAttachments(drafts);
    throw error;
  }
  return {
    attachments: drafts,
    draftRev: actions.captureInsertion().draftRev,
    quoteText: (0, import_dsh_client_ui_primitives5.formatQuoteText)(text),
    summaryText: title + " " + detail
  };
}
function Panel({ sessionId, useTabInfo, ctx, draftAnnotations, t = defaultT }) {
  const tRef = (0, import_react7.useRef)(t);
  tRef.current = t;
  const { tab } = useTabInfo();
  const [inventory, setInventory] = (0, import_react7.useState)({ devices: [], errors: [], tools: {} });
  const [choice, setChoice] = (0, import_react7.useState)("");
  const [connected, setConnected] = (0, import_react7.useState)(null);
  const [marking, setMarking] = (0, import_react7.useState)(false);
  const [ready, setReady] = (0, import_react7.useState)(false);
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const [status, setStatus] = (0, import_react7.useState)("");
  const [error, setError] = (0, import_react7.useState)("");
  const [marks, setMarks] = (0, import_react7.useState)([]);
  const [pendingMark, setPendingMark] = (0, import_react7.useState)(null);
  const [quoteError, setQuoteError] = (0, import_react7.useState)("");
  const [activeMark, setActiveMark] = (0, import_react7.useState)(null);
  const [adding, setAdding] = (0, import_react7.useState)(false);
  const [text, setText] = (0, import_react7.useState)("");
  const [layout, setLayout] = (0, import_react7.useState)([]);
  const [estimated, setEstimated] = (0, import_react7.useState)([]);
  const [layoutLoading, setLayoutLoading] = (0, import_react7.useState)(false);
  const [layoutStatus, setLayoutStatus] = (0, import_react7.useState)("");
  const [hovered, setHovered] = (0, import_react7.useState)(null);
  const [showGrid, setShowGrid] = (0, import_react7.useState)(false);
  const [environment, setEnvironment] = (0, import_react7.useState)(null);
  const [setupOpen, setSetupOpen] = (0, import_react7.useState)(false);
  const [setupChecking, setSetupChecking] = (0, import_react7.useState)(false);
  const [setupRunning, setSetupRunning] = (0, import_react7.useState)("");
  const [setupError, setSetupError] = (0, import_react7.useState)("");
  const [setupNotice, setSetupNotice] = (0, import_react7.useState)("");
  const [fileSession, setFileSession] = (0, import_react7.useState)(null);
  const [recording, setRecording] = (0, import_react7.useState)(null);
  const [cameraOpening, setCameraOpening] = (0, import_react7.useState)(null);
  const activeRecording = (0, import_react7.useRef)(null);
  const canvas = (0, import_react7.useRef)(null);
  const gridCanvas = (0, import_react7.useRef)(null);
  const annotationCanvas = (0, import_react7.useRef)(null);
  const annotationFrame = (0, import_react7.useRef)(0);
  const viewport = (0, import_react7.useRef)(null);
  const visible = (0, import_react7.useRef)(false);
  visible.current = tab.visible;
  const operation = (0, import_react7.useRef)(null);
  const releasing = (0, import_react7.useRef)(null);
  const resumePreview = (0, import_react7.useRef)(null);
  const [panelKey] = (0, import_react7.useState)(() => crypto.randomUUID());
  const openSequence = (0, import_react7.useRef)(0);
  const frozen = (0, import_react7.useRef)(null);
  const liveDuringMark = (0, import_react7.useRef)(null);
  const draftDevice = (0, import_react7.useRef)(null);
  const draftActive = (0, import_react7.useRef)(false);
  const geometry = (0, import_react7.useRef)({ rotation: 0 });
  const format = (0, import_react7.useRef)({});
  const pointer = (0, import_react7.useRef)(null);
  const wheelAt = (0, import_react7.useRef)(0);
  const screenClicked = (0, import_react7.useRef)(false);
  const keys = (0, import_react7.useRef)(/* @__PURE__ */ new Map());
  const heldShortcuts = (0, import_react7.useRef)(/* @__PURE__ */ new Set());
  const tentative = (0, import_react7.useRef)(null);
  const layoutCapture = (0, import_react7.useRef)(null);
  const nextMarkId = (0, import_react7.useRef)(1);
  const inserting = (0, import_react7.useRef)(false);
  const checkedEnvironment = (0, import_react7.useRef)(false);
  const inventoryRequest = (0, import_react7.useRef)(0);
  const missingDevice = (0, import_react7.useRef)(null);
  async function refresh(signal) {
    const requestId = ++inventoryRequest.current;
    const current = operation.current;
    try {
      const result = await json("/devices", { signal }, tRef.current);
      if (signal?.aborted || requestId !== inventoryRequest.current) return;
      setInventory(result);
      const active = current?.info && current === operation.current && current.device.platform === "ios";
      const missing = active && !result.errors.some((error2) => error2.startsWith("iPhone \xB7")) && !result.devices.some((device) => device.id === current.device.id);
      if (missing && missingDevice.current === current && !draftActive.current) {
        void stop();
        notice(tRef.current("device.disconnected"));
      }
      missingDevice.current = missing ? current : null;
      if (!operation.current && !draftActive.current) {
        setChoice((previous) => result.devices.some((device) => device.id === previous) ? previous : result.devices.find((device) => device.state === "device")?.id || "");
      }
    } catch (failure) {
      if (!signal?.aborted && requestId === inventoryRequest.current) setError(failure.message);
    }
  }
  async function checkEnvironment(signal, showWhenNeeded = false, options = {}) {
    setSetupChecking(true);
    try {
      const params = new URLSearchParams();
      if (options?.harmonyTarget) params.set("harmonyTarget", options.harmonyTarget);
      if (options?.simulatorTarget) params.set("simulatorTarget", options.simulatorTarget);
      const query = params.size ? "?" + params.toString() : "";
      const report = await json("/setup" + query, { signal }, tRef.current);
      if (signal?.aborted) return;
      setEnvironment(report);
      if (showWhenNeeded && (report.android?.adb === "missing" || report.android?.scrcpy === "missing")) {
        setSetupOpen(true);
      }
      checkedEnvironment.current = true;
    } catch (failure) {
      if (!signal?.aborted) setSetupError(failure.message);
    } finally {
      if (!signal?.aborted) setSetupChecking(false);
    }
  }
  async function runEnvironmentAction(action, deviceId) {
    if (setupRunning) return;
    setSetupRunning(action);
    setSetupError("");
    setSetupNotice("");
    try {
      setEnvironment(await post("/setup", { action, deviceId }, void 0, tRef.current));
      if (action === "mount") setSetupNotice("setup.iphonePrepared");
      await refresh();
    } catch (failure) {
      setSetupError(failure.message);
      await checkEnvironment();
    } finally {
      setSetupRunning("");
    }
  }
  (0, import_react7.useEffect)(() => {
    if (!tab.visible || checkedEnvironment.current) return;
    const abort = new AbortController();
    void checkEnvironment(abort.signal, true);
    return () => abort.abort();
  }, [tab.visible]);
  (0, import_react7.useEffect)(() => {
    if (!tab.visible || !setupOpen || !environment?.installing || setupRunning) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      void checkEnvironment(abort.signal);
    }, 1800);
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [tab.visible, setupOpen, environment, setupRunning]);
  (0, import_react7.useEffect)(() => {
    if (!tab.visible) return;
    const abort = new AbortController();
    let timer;
    async function poll() {
      await refresh(abort.signal);
      if (!abort.signal.aborted) timer = setTimeout(poll, 3e3);
    }
    void poll();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [tab.visible, connected?.id]);
  const simulatorInventory = inventory.devices.filter((device) => device.simulator).map((device) => [device.serial, device.background]).join("|");
  (0, import_react7.useEffect)(() => {
    if (!tab.visible || !setupOpen || setupRunning) return;
    const abort = new AbortController();
    void checkEnvironment(abort.signal);
    return () => abort.abort();
  }, [tab.visible, setupOpen, simulatorInventory]);
  function notice(message) {
    setStatus(message);
    setError("");
  }
  function finishRecording() {
    const active = activeRecording.current;
    if (!active || active.stopping) return;
    active.stopping = true;
    setRecording((previous) => previous && { ...previous, saving: true });
    active.stop();
  }
  async function capture(action) {
    const current = operation.current;
    if (!current?.info || draftActive.current || !canPreview()) return;
    if (action === "files" && current.info.files) {
      const id = current.info.id;
      setFileSession((open) => open === id ? null : id);
      return;
    }
    const source = canvas.current;
    if (!source || !ready) return;
    try {
      if (action === "screenshot") {
        downloadBlob(await canvasBlob(source, tRef.current), captureFilename("screenshot", "png"));
        setStatus(tRef.current("capture.screenshotSaved"));
      } else if (action === "camera" && current.info.camera && cameraOpening !== current.info.id) {
        const id = current.info.id;
        setCameraOpening(id);
        try {
          releaseInput();
          await post("/sessions/" + id + "/camera", {}, { signal: current.abort.signal }, tRef.current);
          if (operation.current === current) canvas.current?.focus({ preventScroll: true });
        } finally {
          setCameraOpening((previous) => previous === id ? null : previous);
        }
      } else if (action === "record" && !activeRecording.current && current.info.mode !== "snapshot" && canRecordCanvas(source)) {
        const active = recordCanvas(source, tRef.current);
        activeRecording.current = active;
        setRecording({ started: Date.now(), saving: false });
        try {
          const blob = await active.done;
          const extension = blob.type.startsWith("video/mp4") ? "mp4" : "webm";
          downloadBlob(blob, captureFilename("recording", extension));
          setStatus(tRef.current("capture.recordingSaved"));
        } finally {
          activeRecording.current = null;
          setRecording(null);
        }
      }
    } catch (failure) {
      if (action !== "camera" || !current.abort.signal.aborted) setError(failure.message);
    }
  }
  function releaseInput() {
    const queue = operation.current?.queue;
    if (pointer.current) queue?.push({ ...pointer.current.input, phase: "up" });
    pointer.current = null;
    screenClicked.current = false;
    if (keys.current.size) queue?.push({ kind: "hid", usages: [] });
    keys.current.clear();
    heldShortcuts.current.clear();
  }
  function detach() {
    finishRecording();
    const previous = operation.current;
    if (!previous) return releasing.current;
    previous.grace?.cancel();
    releaseInput();
    operation.current = null;
    previous.queue?.close();
    if (!previous.info) {
      previous.abort.abort();
      return releasing.current;
    }
    releasing.current = remove(previous.info).finally(() => previous.abort.abort());
    return releasing.current;
  }
  function stop() {
    const released = detach();
    if (layoutCapture.current) {
      layoutCapture.current.abort();
      setLayoutLoading(false);
      setLayoutStatus("");
    }
    setConnected(null);
    setBusy(false);
    if (!draftActive.current) setReady(false);
    return released;
  }
  function canPreview() {
    return visible.current && !document.hidden && !tab.signal.aborted;
  }
  function suspendPreview() {
    const current = operation.current;
    if (!current) return;
    resumePreview.current = { device: current.device, snapshot: current.snapshot, compatibility: current.compatibility };
    void stop();
  }
  function updatePreviewVisibility() {
    const current = operation.current;
    if (!canPreview()) {
      if (!current?.grace) return suspendPreview();
      releaseInput();
      finishRecording();
      current.grace.hide();
      return;
    }
    current?.grace?.show();
    const previous = resumePreview.current;
    resumePreview.current = null;
    if (previous) void connect(previous.device, previous.snapshot, false, previous.compatibility);
  }
  (0, import_react7.useEffect)(updatePreviewVisibility, [tab.visible]);
  (0, import_react7.useEffect)(() => {
    function dispose() {
      resumePreview.current = null;
      layoutCapture.current?.abort();
      void detach();
    }
    document.addEventListener("visibilitychange", updatePreviewVisibility);
    window.addEventListener("pagehide", suspendPreview);
    window.addEventListener("pageshow", updatePreviewVisibility);
    tab.signal.addEventListener("abort", dispose);
    return () => {
      document.removeEventListener("visibilitychange", updatePreviewVisibility);
      window.removeEventListener("pagehide", suspendPreview);
      window.removeEventListener("pageshow", updatePreviewVisibility);
      tab.signal.removeEventListener("abort", dispose);
      dispose();
    };
  }, [tab.signal]);
  (0, import_react7.useEffect)(() => {
    const current = operation.current;
    if (!connected || current?.info?.id !== connected.id) return;
    const timer = setInterval(async () => {
      if (!canPreview()) return;
      try {
        const response = await request("/sessions/" + connected.id + "/heartbeat", {
          method: "POST",
          signal: AbortSignal.any([current.abort.signal, AbortSignal.timeout(4e3)])
        });
        await response.body?.cancel();
        if (response.status === 404 && operation.current === current) {
          if (!canPreview()) return suspendPreview();
          setError(tRef.current("error.sessionClosed"));
          void stop();
        }
      } catch {
      }
    }, 5e3);
    return () => clearInterval(timer);
  }, [connected?.id]);
  function paint(frame) {
    const target = draftActive.current ? liveDuringMark.current : canvas.current;
    if (!target) return;
    const width = frame.displayWidth || frame.videoWidth || frame.width;
    const height = frame.displayHeight || frame.videoHeight || frame.height;
    if (!width || !height) return;
    const native = format.current;
    const rotation = native.width && native.height && native.width > native.height === width > height ? ((native.rotation || 0) + 360) % 360 : 0;
    const sideways = rotation === 90 || rotation === 270;
    if (geometry.current.rotation !== rotation || geometry.current.width && geometry.current.width !== width || geometry.current.height && geometry.current.height !== height) releaseInput();
    geometry.current = { width, height, rotation, valid: true };
    const targetWidth = sideways ? height : width;
    const targetHeight = sideways ? width : height;
    if (target.width !== targetWidth) target.width = targetWidth;
    if (target.height !== targetHeight) target.height = targetHeight;
    const gc = target.getContext("2d");
    gc.save();
    gc.translate(targetWidth / 2, targetHeight / 2);
    gc.rotate(rotation * Math.PI / 180);
    gc.drawImage(frame, -width / 2, -height / 2);
    gc.restore();
    if (!draftActive.current) setReady(true);
  }
  async function grab(info = operation.current?.info) {
    const current = operation.current;
    if (!info || current?.info !== info || current.grabbing || !SNAPSHOT_MODES.has(info.mode)) return;
    current.grabbing = true;
    try {
      const response = await request("/sessions/" + info.id + "/snapshot", { signal: current.abort.signal });
      if (!response.ok) throw new Error((await response.json()).error);
      const frame = await createImageBitmap(await response.blob());
      try {
        if (operation.current?.info === info) paint(frame);
      } finally {
        frame.close();
      }
    } catch (failure) {
      if (operation.current?.info === info) setError(failure.message);
    } finally {
      current.grabbing = false;
    }
  }
  async function connect(device, snapshot = false, replace = true, compatibility = false) {
    if (device?.state !== "device" || !canPreview() || operation.current?.opening) return;
    const released = stop();
    const abort = new AbortController();
    const current = { abort, device, snapshot, compatibility, info: null, queue: null, opening: true };
    if (device.platform === "ios" && !snapshot) {
      current.grace = previewGrace(() => {
        if (operation.current === current) suspendPreview();
      });
    }
    operation.current = current;
    setBusy(true);
    notice(tRef.current("status.connecting", { name: displayDeviceName(device, tRef.current) }));
    try {
      await released;
      if (operation.current !== current) return;
      setText("");
      format.current = {};
      geometry.current = { rotation: 0 };
      const info = await post("/sessions", {
        deviceId: device.id,
        snapshot,
        replace,
        compatibility,
        panelKey,
        sequence: ++openSequence.current
      }, { signal: abort.signal }, tRef.current);
      if (operation.current !== current) {
        await remove(info);
        return;
      }
      current.info = info;
      current.queue = inputQueue((input) => post("/sessions/" + info.id + "/input", input, void 0, tRef.current), (failure) => {
        if (operation.current === current) setError(failure.message);
      }, tRef.current);
      setConnected({ device, ...info });
      if (info.controlsPending) {
        void json("/sessions/" + info.id + "/controls", { signal: abort.signal }, tRef.current).then((controls) => {
          if (operation.current !== current) return;
          setConnected((previous) => previous?.id === info.id ? { ...previous, ...controls, controlsPending: false } : previous);
        }).catch((failure) => {
          if (operation.current !== current) return;
          setConnected((previous) => previous?.id === info.id ? { ...previous, controlsPending: false } : previous);
          setError(failure.message);
        });
      }
      notice("");
      if (SNAPSHOT_MODES.has(info.mode)) {
        await grab(info);
      } else {
        const fail = (failure) => {
          if (operation.current !== current || abort.signal.aborted) return;
          if (!canPreview()) return suspendPreview();
          setError(failure.message);
          setStatus(tRef.current("status.previewStopped"));
          if (failure.message === tRef.current("error.hevcNeedsFfmpeg")) setSetupOpen(true);
          void stop();
        };
        void monitorVideo(info, request, abort.signal, (frame) => {
          if (operation.current === current) paint(frame);
        }, (data) => {
          if (operation.current !== current) return;
          if (["width", "height", "rotation"].some((key) => data[key] !== void 0 && format.current[key] !== data[key])) {
            releaseInput();
            geometry.current.valid = false;
          }
          format.current = { ...format.current, ...data };
        }, fail, tRef.current).then(() => fail(new Error(tRef.current("error.videoDisconnected"))), fail);
      }
    } catch (failure) {
      if (operation.current === current) {
        if (!canPreview()) return suspendPreview();
        setError(failure.message);
        setStatus(tRef.current("status.connectFailed"));
        if (device.platform === "android" && /scrcpy|Android SDK/.test(failure.message)) setSetupOpen(true);
        if (device.platform === "harmony" && /hdc|HarmonyOS/i.test(failure.message)) setSetupOpen(true);
        if (device.platform === "ios" && failure.status !== 409) setSetupOpen(true);
        await stop();
      }
    } finally {
      if (operation.current === current) {
        current.opening = false;
        setBusy(false);
      }
    }
  }
  async function readLayout(info, frame) {
    const abort = new AbortController();
    layoutCapture.current?.abort();
    layoutCapture.current = abort;
    setLayoutLoading(true);
    try {
      const { format: layoutFormat, xml, tree, points, picture, mime } = await json("/sessions/" + info.id + "/layout", { signal: abort.signal }, tRef.current);
      if (abort.signal.aborted) return;
      const binary = atob(picture);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const bitmap = await createImageBitmap(new Blob([bytes], { type: mime || "image/png" }));
      try {
        if (frozen.current !== frame || abort.signal.aborted) return;
        if (!matchesFrozenFrame(frame, bitmap)) {
          setLayoutStatus(tRef.current("layout.frameChanged"));
          return;
        }
        let nodes;
        if (layoutFormat === "wda") nodes = wdaLayout(xml, tRef.current);
        else if (layoutFormat === "harmony") nodes = harmonyLayout(tree, bitmap.width, bitmap.height, tRef.current);
        else if (layoutFormat === "ios-simulator") {
          nodes = iosSimulatorLayout(tree, points?.width || bitmap.width, points?.height || bitmap.height, tRef.current);
        } else nodes = androidLayout(xml, bitmap.width, bitmap.height, tRef.current);
        setHovered(null);
        setLayout(nodes);
        setLayoutStatus(nodes.length ? "" : tRef.current("layout.empty"));
      } finally {
        bitmap.close();
      }
    } catch (failure) {
      if (!abort.signal.aborted && frozen.current === frame) {
        setLayoutStatus(tRef.current("layout.fallbackManual", { message: localizeMessage(failure.message, tRef.current) }));
      }
    } finally {
      if (layoutCapture.current === abort) {
        layoutCapture.current = null;
        if (!abort.signal.aborted) setLayoutLoading(false);
      }
    }
  }
  function freeze() {
    if (!ready || !canvas.current || !connected) return;
    finishRecording();
    setFileSession(null);
    releaseInput();
    draftActive.current = true;
    const source = canvas.current;
    const image = document.createElement("canvas");
    image.width = source.width;
    image.height = source.height;
    image.getContext("2d").drawImage(source, 0, 0);
    frozen.current = image;
    const live = document.createElement("canvas");
    live.width = source.width;
    live.height = source.height;
    live.getContext("2d").drawImage(source, 0, 0);
    liveDuringMark.current = live;
    draftDevice.current = connected.device;
    setMarks([]);
    setActiveMark(null);
    setLayout([]);
    setEstimated([]);
    setHovered(null);
    setLayoutStatus("");
    setMarking(true);
    notice("");
    if (connected.layout) void readLayout(connected, image);
  }
  function showLive() {
    layoutCapture.current?.abort();
    draftActive.current = false;
    tentative.current = null;
    frozen.current = null;
    const live = liveDuringMark.current;
    liveDuringMark.current = null;
    setMarks([]);
    setActiveMark(null);
    setLayout([]);
    setLayoutLoading(false);
    setHovered(null);
    setLayoutStatus("");
    setMarking(false);
    setReady(!!connected && !!live);
    if (connected && live && canvas.current) drawMarkers(canvas.current, live, []);
    if (connected && SNAPSHOT_MODES.has(connected.mode)) void grab();
  }
  function currentPoint(event, outside = false, rect = canvas.current.getBoundingClientRect()) {
    return pointOnFrame(event.clientX, event.clientY, rect, canvas.current.width, canvas.current.height, outside);
  }
  function touch(point, phase) {
    const raw = unrotate(point, geometry.current.rotation);
    return { kind: "pointer", phase, ...raw, width: geometry.current.width, height: geometry.current.height };
  }
  const supportsGrid = ["ios", "harmony"].includes(draftDevice.current?.platform);
  const useEstimate = marking && supportsGrid && showGrid && !layout.length;
  const gridNodes = useEstimate ? estimated : layout;
  (0, import_react7.useLayoutEffect)(() => {
    if (useEstimate && frozen.current) {
      setEstimated(estimateLayout(frozen.current, tRef.current("layout.region")));
    }
  }, [useEstimate]);
  function snapAt(event, point, rect) {
    if (!point || !gridNodes.length || event.shiftKey) return null;
    const target = canvas.current;
    const scale = Math.min(rect.width / target.width, rect.height / target.height);
    const element = hitLayout(gridNodes, point, { x: 5 / (target.width * scale), y: 5 / (target.height * scale) });
    return event.altKey ? parentElement(element) : element;
  }
  function drawSelection() {
    if (!frozen.current || !annotationCanvas.current) return;
    const mark = tentative.current;
    const drawn = pendingMark ? [...marks, pendingMark] : mark?.dragging ? [...marks, { ...mark, id: nextMarkId.current }] : marks;
    drawAnnotationOverlay(annotationCanvas.current, frozen.current, drawn, {
      highlight: hovered,
      accent: getComputedStyle(canvas.current).color,
      activeId: activeMark
    });
  }
  function scheduleSelection() {
    if (annotationFrame.current) return;
    annotationFrame.current = requestAnimationFrame(() => {
      annotationFrame.current = 0;
      drawSelection();
    });
  }
  function down(event) {
    if (!ready || event.button !== 0) return;
    const queue = operation.current?.queue;
    if (marking && (pendingMark || tentative.current)) return;
    if (!marking && (!canControl || !queue || !geometry.current.valid || pointer.current)) return;
    const rect = canvas.current.getBoundingClientRect();
    const point = currentPoint(event, false, rect);
    if (!point) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (marking) {
      const element = snapAt(event, point, rect);
      setHovered(element);
      tentative.current = {
        id: event.pointerId,
        start: point,
        end: point,
        x: event.clientX,
        y: event.clientY,
        dragging: false,
        element
      };
    } else {
      screenClicked.current = true;
      const input = touch(point, "down");
      pointer.current = { id: event.pointerId, input };
      queue.push(input);
    }
  }
  function move(event) {
    if (pendingMark || !marking && pointer.current?.id !== event.pointerId) return;
    const rect = canvas.current.getBoundingClientRect();
    if (marking) {
      const mark = tentative.current;
      if (mark?.id === event.pointerId) {
        const point = currentPoint(event, true, rect);
        if (!point) return;
        mark.dragging ||= Math.hypot(event.clientX - mark.x, event.clientY - mark.y) >= 5;
        if (mark.dragging) {
          mark.end = point;
          setHovered(null);
          scheduleSelection();
        }
      } else {
        setHovered(snapAt(event, currentPoint(event, false, rect), rect));
      }
    } else {
      const point = currentPoint(event, true, rect);
      if (!point) return;
      const input = touch(point, "move");
      pointer.current.input = input;
      operation.current?.queue?.push(input);
    }
  }
  function up(event, cancelled = false) {
    if (marking && tentative.current?.id === event.pointerId) {
      const mark = tentative.current;
      tentative.current = null;
      if (cancelled) {
        scheduleSelection();
      } else {
        const end = currentPoint(event, true) || mark.end;
        const dragging = mark.dragging || Math.hypot(event.clientX - mark.x, event.clientY - mark.y) >= 5;
        const element = dragging ? null : mark.element;
        const start = element?.start || mark.start;
        const id = nextMarkId.current;
        setActiveMark(id);
        setHovered(null);
        setQuoteError("");
        setPendingMark({
          id,
          start,
          end: element?.end || (dragging ? end : start),
          element: element ? { type: element.type, identifier: element.identifier, label: element.label } : void 0
        });
      }
    } else if (pointer.current?.id === event.pointerId) {
      const point = cancelled ? null : currentPoint(event, true);
      operation.current?.queue?.push(point ? touch(point, "up") : { ...pointer.current.input, phase: "up" });
      pointer.current = null;
    }
  }
  (0, import_react7.useLayoutEffect)(() => {
    if (marking && showGrid && frozen.current) {
      drawLayoutGrid(gridCanvas.current, frozen.current, gridNodes, getComputedStyle(canvas.current).color);
    }
  }, [marking, showGrid, gridNodes]);
  (0, import_react7.useLayoutEffect)(() => {
    if (marking) drawSelection();
    return () => {
      cancelAnimationFrame(annotationFrame.current);
      annotationFrame.current = 0;
    };
  }, [marks, marking, hovered, activeMark, pendingMark]);
  (0, import_react7.useEffect)(() => {
    if (!tab.visible || !REFRESHING_SNAPSHOTS.has(connected?.mode) || marking) return;
    const interval = connected?.mode === "harmony" ? 120 : connected?.mode === "simulator" && connected?.input ? 150 : 800;
    let running = true;
    let timer;
    async function tick() {
      await grab();
      if (running) timer = setTimeout(tick, interval);
    }
    timer = setTimeout(tick, interval);
    return () => {
      running = false;
      clearTimeout(timer);
    };
  }, [tab.visible, connected?.id, marking]);
  function wheel(event) {
    if (!ready || marking || !canControl || pointer.current || !geometry.current.valid) return;
    const queue = operation.current?.queue;
    if (!queue) return;
    const dx = event.deltaX || 0;
    const dy = event.deltaY || 0;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
    event.preventDefault();
    const now = Date.now();
    if (now - wheelAt.current < 160) return;
    const rect = canvas.current.getBoundingClientRect();
    const origin = currentPoint(event, false, rect);
    if (!origin) return;
    wheelAt.current = now;
    const vertical = Math.abs(dy) >= Math.abs(dx);
    const step = vertical ? Math.max(-0.28, Math.min(0.28, -Math.sign(dy) * Math.min(0.28, Math.max(0.1, Math.abs(dy) / 500)))) : Math.max(-0.28, Math.min(0.28, -Math.sign(dx) * Math.min(0.28, Math.max(0.1, Math.abs(dx) / 500))));
    const clampAxis = (value) => Math.max(0.05, Math.min(0.95, value));
    const start = { x: clampAxis(origin.x), y: clampAxis(origin.y) };
    const mid = vertical ? { x: start.x, y: clampAxis(start.y + step * 0.5) } : { x: clampAxis(start.x + step * 0.5), y: start.y };
    const end = vertical ? { x: start.x, y: clampAxis(start.y + step) } : { x: clampAxis(start.x + step), y: start.y };
    if (Math.hypot(end.x - start.x, end.y - start.y) < 0.02) return;
    queue.push(touch(start, "down"));
    queue.push(touch(mid, "move"));
    queue.push(touch(end, "up"));
  }
  function keyboard(event, pressed) {
    if (!canControl || event.nativeEvent.isComposing) return;
    if (event.key === "Tab" && (event.shiftKey || !screenClicked.current) && (pressed || !keys.current.has(event.code))) return;
    const queue = operation.current?.queue;
    const shortcut = shortcutKey(event, connected.buttons || []);
    if (shortcut || heldShortcuts.current.has(event.code)) {
      event.preventDefault();
      event.stopPropagation();
      if (!pressed) heldShortcuts.current.delete(event.code);
      else if (!event.repeat && shortcut) {
        if (keys.current.size) {
          keys.current.clear();
          queue?.push({ kind: "hid", usages: [] });
        }
        heldShortcuts.current.add(event.code);
        queue?.push({ kind: "key", key: shortcut });
      }
      return;
    }
    if (connected.mode === "coredevice") {
      const usage = hidUsage(event.code);
      if (!usage) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (pressed) keys.current.set(event.code, usage);
      else keys.current.delete(event.code);
      queue?.push({ kind: "hid", usages: [...keys.current.values()] });
    } else if (pressed && (connected.mode === "scrcpy" || connected.mode === "harmony" || connected.mode === "harmony-stream" || connected.mode === "simulator" || connected.mode === "simulator-stream")) {
      const supported = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Tab", "Backspace", "Delete", "Escape"];
      if (supported.includes(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        event.stopPropagation();
        queue?.push({ kind: "key", key: event.key });
      }
    }
  }
  async function addAnnotation(note) {
    const frame = frozen.current;
    const device = draftDevice.current;
    if (inserting.current || !pendingMark || !frame || !device) return;
    const mark = { ...pendingMark, note };
    inserting.current = true;
    setAdding(true);
    setQuoteError("");
    try {
      const image = document.createElement("canvas");
      drawMarkers(image, frame, [mark]);
      const png = await canvasBlob(image, tRef.current);
      if (!visible.current || tab.signal.aborted || frozen.current !== frame) {
        throw new Error(tRef.current("draft.returnToSession"));
      }
      const link = addDraft(ctx, draftAnnotations.actions(sessionId), sessionId, png, device, mark, tRef.current);
      const attachmentId = draftAnnotations.track(sessionId, link, () => {
        setMarks((previous) => previous.filter((item) => item.attachmentId !== attachmentId));
        setActiveMark((previous) => previous === mark.id ? null : previous);
      });
      nextMarkId.current++;
      setMarks((previous) => [...previous, { ...mark, attachmentId }]);
      setPendingMark(null);
      notice(tRef.current("inspector.addedToDraft"));
    } catch (failure) {
      setQuoteError(failure.message);
    } finally {
      inserting.current = false;
      setAdding(false);
    }
  }
  async function exportAnnotations(action) {
    if (!frozen.current || !draftDevice.current) return;
    try {
      if (action === "copy") {
        await navigator.clipboard.writeText(annotationText(draftDevice.current, marks, tRef.current));
        notice(tRef.current("inspector.copied"));
        return;
      }
      const image = document.createElement("canvas");
      drawMarkers(image, frozen.current, marks);
      const png = await canvasBlob(image, tRef.current);
      downloadBlob(png, "mobile-preview.png");
    } catch (failure) {
      setError(failure.message);
    }
  }
  const selected = inventory.devices.find((device) => device.id === choice);
  const still = SNAPSHOT_MODES.has(connected?.mode);
  const canControl = !marking && ready && !!connected && (connected.input !== void 0 ? connected.input : !still || connected.mode === "wda" || connected.mode === "harmony");
  const pending = busy || !!connected && !ready;
  const activity = marking ? t("activity.frozen") : pending ? t("activity.connecting") : connected && ready ? still ? t("activity.snapshot") : t("activity.live") : "";
  const activityState = marking ? "idle" : pending ? "ongoing" : still ? "idle" : activity ? "done" : void 0;
  const filesOpen = !marking && !!connected?.files && fileSession === connected.id;
  return /* @__PURE__ */ import_react7.default.createElement("section", { className: "mdp-panel", "aria-label": t("tab.title") }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-toolbar" }, /* @__PURE__ */ import_react7.default.createElement(
    DevicePicker,
    {
      devices: inventory.devices,
      selected,
      choice,
      marking,
      connectedId: connected?.device.id,
      activity,
      activityState,
      disabled: busy || marking || !inventory.devices.length,
      t,
      onSelect: (id) => {
        const next = inventory.devices.find((device) => device.id === id);
        if (!next) return;
        setChoice(next.id);
        if (connected && connected.device.id !== next.id) void connect(next);
      }
    }
  ), /* @__PURE__ */ import_react7.default.createElement(ToolButton, { label: t("toolbar.refresh"), icon: /* @__PURE__ */ import_react7.default.createElement(RefreshIcon, { size: 15 }), disabled: busy, onClick: () => refresh() }), /* @__PURE__ */ import_react7.default.createElement(
    ToolButton,
    {
      label: t("toolbar.setup"),
      icon: /* @__PURE__ */ import_react7.default.createElement(SettingsIcon, { size: 15 }),
      "aria-expanded": setupOpen,
      onClick: () => {
        setSetupOpen(!setupOpen);
        if (!setupOpen) setSetupError("");
      }
    }
  ), connected && /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Button,
    {
      size: "sm",
      className: "mdp-disconnect",
      disabled: busy,
      onClick: async () => {
        await stop();
        notice(t("toolbar.disconnectedNotice"));
      }
    },
    t("toolbar.disconnect")
  )), (connected || marking) && /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-actionbar" }, /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Button,
    {
      size: "sm",
      className: "mdp-annotation-toggle",
      disabled: marking ? !!pendingMark : !ready,
      icon: marking ? /* @__PURE__ */ import_react7.default.createElement(ChevronLeftIcon, { size: 14 }) : /* @__PURE__ */ import_react7.default.createElement(EditIcon, { size: 14 }),
      "aria-label": t(marking ? "mode.backToPreview" : "mode.annotateAria"),
      onClick: marking ? showLive : freeze
    },
    t(marking ? "mode.backToPreview" : "mode.annotate")
  ), canControl && !!connected.buttons?.length && /* @__PURE__ */ import_react7.default.createElement(DeviceButtons, { key: "buttons:" + connected.id, buttons: connected.buttons, t, onPress: (key) => {
    operation.current?.queue?.push({ kind: "key", key });
    canvas.current?.focus({ preventScroll: true });
  } }), /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-context-actions" }, marking && (supportsGrid || layoutLoading || !!layout.length) && /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Button,
    {
      size: "sm",
      className: "mdp-grid-toggle",
      icon: layoutLoading ? /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.StateDot, { state: "ongoing", size: 15 }) : /* @__PURE__ */ import_react7.default.createElement(LayersIcon, { size: 15 }),
      disabled: layoutLoading && !supportsGrid,
      "aria-busy": layoutLoading,
      "aria-pressed": showGrid,
      onClick: () => {
        setHovered(null);
        setShowGrid(!showGrid);
      }
    },
    t("mode.layoutGrid")
  ), !marking && still && /* @__PURE__ */ import_react7.default.createElement(ToolButton, { label: t("mode.refreshSnapshot"), icon: /* @__PURE__ */ import_react7.default.createElement(RefreshIcon, { size: 15 }), onClick: () => grab() }), !marking && connected && (ready || connected.files) && /* @__PURE__ */ import_react7.default.createElement(
    CaptureControls,
    {
      key: connected.id,
      ready,
      canRecord: ready && connected.mode !== "snapshot" && canRecordCanvas(canvas.current),
      canOpenCamera: connected.camera,
      openingCamera: cameraOpening === connected.id,
      hasFiles: !!connected.files,
      filesOpen,
      t,
      recording,
      onAction: capture,
      onStop: finishRecording
    }
  ))), !!(error || inventory.errors.length) && /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-feedback", role: "alert" }, /* @__PURE__ */ import_react7.default.createElement(WarningIcon, { size: 15 }), /* @__PURE__ */ import_react7.default.createElement("span", null, [error, ...inventory.errors].filter(Boolean).map((message) => localizeMessage(message, t)).join("\n"))), connected?.mode === "iphone-refresh" && /* @__PURE__ */ import_react7.default.createElement("p", { className: "mdp-status" }, t("stage.iphoneRefresh")), connected?.mode === "iphone-stream" && !connected.input && /* @__PURE__ */ import_react7.default.createElement("p", { className: "mdp-status" }, t(connected.controlsPending ? "stage.controlProbe" : "stage.iphoneView")), setupOpen && /* @__PURE__ */ import_react7.default.createElement(
    SetupPanel,
    {
      report: environment,
      checking: setupChecking,
      error: setupError,
      running: setupRunning,
      notice: setupNotice && t(setupNotice),
      t,
      androidReady: inventory.devices.some((device) => device.platform === "android" && device.state === "device"),
      phones: inventory.devices.filter((device) => device.platform === "ios" && device.usb),
      selectedId: selected?.id,
      initialTab: selected?.platform === "ios" ? selected.simulator ? "simulator" : "ios" : selected?.platform === "harmony" ? "harmony" : "android",
      onCheck: (options) => {
        setSetupError("");
        setSetupNotice("");
        void checkEnvironment(void 0, false, options);
        void refresh();
      },
      onAction: runEnvironmentAction,
      onClose: () => setSetupOpen(false)
    }
  ), filesOpen && tab.visible && /* @__PURE__ */ import_react7.default.createElement(
    DeviceFiles,
    {
      key: "files:" + connected.id,
      session: connected,
      load: (path, data, options) => post(path, data, options, tRef.current),
      request,
      t,
      onClose: () => setFileSession(null)
    }
  ), !marking && status && !pending && !error && /* @__PURE__ */ import_react7.default.createElement("p", { className: "mdp-notice mdp-status", role: "status" }, status), /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-workspace", "data-marking": marking }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-viewport", ref: viewport }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-stage", "aria-busy": pending }, !ready && /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-placeholder" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-placeholder-icon" }, pending ? /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.StateDot, { state: "ongoing", size: 21 }) : /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 24 })), /* @__PURE__ */ import_react7.default.createElement("strong", null, pending ? t("stage.connecting") : inventory.devices.length ? t("stage.readyTitle") : t("stage.emptyTitle")), pending ? /* @__PURE__ */ import_react7.default.createElement("span", null, t("stage.waitingFrame")) : selected?.state === "device" ? /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-connect-actions" }, /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.Button, { size: "sm", variant: "primary", "aria-label": t("stage.connectAria"), onClick: () => connect(selected) }, t("stage.connect")), selected.platform === "ios" && !selected.simulator && inventory.tools.iphone && (!selected.version || Number.parseInt(selected.version, 10) >= 27) && /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.Button, { size: "sm", variant: "outline", onClick: () => connect(selected, false, true, true) }, t("stage.iphoneCompat")), selected.platform === "ios" && !selected.simulator && (inventory.tools.goIos || inventory.tools.iphone) && /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Button,
    {
      size: "sm",
      variant: "outline",
      onClick: () => connect(selected, true)
    },
    t("stage.snapshotOnly")
  )) : /* @__PURE__ */ import_react7.default.createElement("span", null, t("stage.emptyHint"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-frame", hidden: !ready }, /* @__PURE__ */ import_react7.default.createElement(
    "canvas",
    {
      ref: canvas,
      className: "mdp-surface",
      "data-interactive": canControl,
      tabIndex: 0,
      "aria-label": t("stage.surfaceAria"),
      onPointerDown: down,
      onPointerMove: move,
      onWheel: wheel,
      "aria-description": canControl ? t("stage.surfaceInteractive") : void 0,
      onPointerLeave: () => {
        if (marking) setHovered(null);
      },
      onPointerUp: (event) => up(event),
      onPointerCancel: (event) => up(event, true),
      onLostPointerCapture: (event) => up(event, true),
      onKeyDown: (event) => keyboard(event, true),
      onKeyUp: (event) => keyboard(event, false),
      onBlur: releaseInput
    }
  ), /* @__PURE__ */ import_react7.default.createElement("canvas", { ref: gridCanvas, className: "mdp-overlay", "aria-hidden": "true", hidden: !marking || !showGrid }), /* @__PURE__ */ import_react7.default.createElement("canvas", { ref: annotationCanvas, className: "mdp-overlay", "aria-hidden": "true", hidden: !marking }))), marking && /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-canvas-caption" }, useEstimate ? /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-status", role: "status", title: layoutStatus }, t(estimated.length ? "layout.estimated" : "layout.guides")) : layoutLoading ? /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-status", role: "status" }, t("layout.loading")) : layoutStatus ? /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-status", role: "status" }, layoutStatus) : /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-layout-hint", title: layoutTitle(hovered) }, hovered ? layoutTitle(hovered) : layout.length ? t("layout.hintSnap") : t("layout.hintManual"))), pendingMark && /* @__PURE__ */ import_react7.default.createElement(
    AnnotationPopup,
    {
      key: pendingMark.id,
      mark: pendingMark,
      canvas,
      viewport,
      busy: adding,
      error: quoteError,
      t,
      onAdd: addAnnotation,
      onCancel: () => {
        setPendingMark(null);
        setActiveMark(null);
        setQuoteError("");
        canvas.current?.focus({ preventScroll: true });
      }
    }
  )), marking && /* @__PURE__ */ import_react7.default.createElement("aside", { className: "mdp-inspector", "aria-label": t("inspector.aria") }, /* @__PURE__ */ import_react7.default.createElement("header", { className: "mdp-inspector-header" }, /* @__PURE__ */ import_react7.default.createElement("h3", null, t("inspector.title")), !!marks.length && /* @__PURE__ */ import_react7.default.createElement("span", { "aria-label": t("inspector.countAria", { count: marks.length }) }, marks.length)), /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-inspector-scroll" }, marks.length ? /* @__PURE__ */ import_react7.default.createElement("ol", { className: "mdp-annotations" }, marks.map((mark) => /* @__PURE__ */ import_react7.default.createElement("li", { className: "mdp-annotation", "data-selected": activeMark === mark.id, key: mark.id }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-annotation-heading" }, /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      type: "button",
      className: "mdp-marker",
      "aria-label": t("inspector.selectAria", { id: mark.id }),
      "aria-pressed": activeMark === mark.id,
      onClick: () => setActiveMark(mark.id)
    },
    mark.id
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "mdp-layout-hint", title: layoutTitle(mark.element) }, layoutTitle(mark.element, true) || t("inspector.manualLabel")), /* @__PURE__ */ import_react7.default.createElement(
    ToolButton,
    {
      label: t("inspector.removeAria", { id: mark.id }),
      icon: /* @__PURE__ */ import_react7.default.createElement(TrashIcon, { size: 14 }),
      onClick: () => {
        try {
          draftAnnotations.remove(sessionId, mark.attachmentId);
        } catch (failure) {
          setError(failure.message);
        }
      }
    }
  )), mark.note && /* @__PURE__ */ import_react7.default.createElement("p", { className: "mdp-annotation-note", title: mark.note }, mark.note)))) : !pendingMark && /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-inspector-empty" }, /* @__PURE__ */ import_react7.default.createElement(EditIcon, { size: 18 }), /* @__PURE__ */ import_react7.default.createElement("span", null, t("inspector.empty")))), /* @__PURE__ */ import_react7.default.createElement("footer", { className: "mdp-footer" }, status && /* @__PURE__ */ import_react7.default.createElement("p", { className: "mdp-status", role: "status" }, status), /* @__PURE__ */ import_react7.default.createElement("div", { className: "mdp-footer-actions" }, /* @__PURE__ */ import_react7.default.createElement(ToolButton, { label: t("inspector.exportPng"), icon: /* @__PURE__ */ import_react7.default.createElement(DownloadIcon, { size: 15 }), onClick: () => exportAnnotations("export") }), /* @__PURE__ */ import_react7.default.createElement(ToolButton, { label: t("inspector.copyNotes"), icon: /* @__PURE__ */ import_react7.default.createElement(CopyIcon, { size: 15 }), onClick: () => exportAnnotations("copy") }))))), canControl && (connected.mode === "scrcpy" || connected.mode === "harmony" || connected.mode === "harmony-stream" || connected.mode === "simulator" || connected.mode === "simulator-stream") && /* @__PURE__ */ import_react7.default.createElement("form", { className: "mdp-textbar", onSubmit: (event) => {
    event.preventDefault();
    if (!text) return;
    operation.current?.queue?.push({ kind: "text", text });
    setText("");
    canvas.current?.focus();
  } }, /* @__PURE__ */ import_react7.default.createElement(
    import_dsh_client_ui_primitives5.Input,
    {
      className: "mdp-text",
      "aria-label": t("textbar.inputAria"),
      placeholder: t("textbar.placeholder"),
      value: text,
      onChange: (event) => setText(event.target.value),
      maxLength: 1e3
    }
  ), /* @__PURE__ */ import_react7.default.createElement(import_dsh_client_ui_primitives5.Button, { size: "sm", type: "submit", disabled: !text }, t("textbar.send"))));
}
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }));
  const t = ctx.locale.bind(LOCALE_NS);
  const draftAnnotations = createDraftAnnotations(ctx.conversation, t);
  const visited = /* @__PURE__ */ new Set();
  const sidebar = ctx.sidebarRight;
  function openPreview(event) {
    const target = sidebar.commandTarget(event.currentTarget);
    if (target) sidebar.openTabFromTarget(KIND, target);
  }
  function useOpenPreviewOnce(sessionId) {
    (0, import_react7.useEffect)(() => {
      if (!sessionId || visited.has(sessionId)) return;
      const frame = requestAnimationFrame(() => {
        if (sidebar.mounted.getSnapshot() !== sessionId || visited.has(sessionId)) return;
        const target = sidebar.commandTarget(null);
        if (!target) return;
        visited.add(sessionId);
        const active = sidebar.active();
        if (!active || active.kind === "guide" && active.id === target.tabId) {
          sidebar.openTab(KIND, active ? { replaceTab: active.id } : {});
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [sessionId]);
  }
  function PreviewShortcut({ sessionId, t: translate = defaultT }) {
    useOpenPreviewOnce(sessionId);
    return /* @__PURE__ */ import_react7.default.createElement(ToolButton, { label: translate("tab.title"), icon: /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 16 }), onClick: openPreview });
  }
  function DeviceButton({ sessionId, t: translate = defaultT }) {
    useOpenPreviewOnce(sessionId);
    return /* @__PURE__ */ import_react7.default.createElement(
      import_dsh_client_ui_primitives5.Button,
      {
        size: "sm",
        className: "mdp-composer-button",
        icon: /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 16 }),
        title: translate("shortcut.openTitle"),
        onClick: openPreview
      },
      translate("tab.title")
    );
  }
  function DraftSync({ sessionId, inputActions, useInput }) {
    const anchor = (0, import_react7.useRef)(null);
    const input = useInput((state) => state);
    const latest = (0, import_react7.useRef)(null);
    latest.current = input;
    (0, import_react7.useEffect)(() => {
      const card = anchor.current?.closest("[data-composer-card]");
      if (!card) return;
      const unbind = draftAnnotations.bind(sessionId, { card, actions: inputActions, input: () => latest.current });
      const observer = new MutationObserver(() => draftAnnotations.reconcile(sessionId));
      const editor = card.querySelector("[data-composer-input]");
      if (editor) observer.observe(editor, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        unbind();
      };
    }, [sessionId, inputActions]);
    (0, import_react7.useEffect)(() => {
      draftAnnotations.reconcile(sessionId);
    }, [sessionId, input.draftRev, input.attachmentIds, input.phase]);
    return /* @__PURE__ */ import_react7.default.createElement("span", { ref: anchor, hidden: true });
  }
  ctx.effect(() => {
    const stylesheet = document.createElement("style");
    stylesheet.textContent = style;
    document.head.append(stylesheet);
    return () => stylesheet.remove();
  });
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: PACKAGE,
    kind: KIND,
    keepMounted: true,
    title: () => t("tab.title"),
    guide: [{
      id: "open",
      order: 45,
      title: () => t("tab.title"),
      description: () => t("guide.description"),
      icon: (props) => /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { ...props, accent: true })
    }]
  }));
  ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register(
    { name: "sidebar.right.pane.tab", key: PACKAGE, locale: LOCALE_NS },
    (props) => /* @__PURE__ */ import_react7.default.createElement(Panel, { ...props, ctx, draftAnnotations })
  )));
  ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register(
    { name: "sidebar.right.pane.tab.title", key: PACKAGE },
    function PreviewTitle({ useTabInfo }) {
      const { tab } = useTabInfo();
      return /* @__PURE__ */ import_react7.default.createElement(import_react7.default.Fragment, null, /* @__PURE__ */ import_react7.default.createElement(PreviewGlyph, { size: 16, className: "mdp-title-icon" }), tab.title);
    }
  )));
  ctx.effect(() => ctx.slots.inject("conversation.input.left", () => ctx.slots.register(
    { name: "conversation.input.left", id: PACKAGE, locale: LOCALE_NS },
    DeviceButton
  )));
  ctx.effect(() => ctx.slots.inject("conversation.input.overlay", () => ctx.slots.register(
    { name: "conversation.input.overlay", id: PACKAGE },
    DraftSync
  )));
  ctx.effect(() => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register(
    { name: "conversation.session.header.utilities", id: PACKAGE, locale: LOCALE_NS },
    PreviewShortcut
  )));
}

return module.exports;
} });

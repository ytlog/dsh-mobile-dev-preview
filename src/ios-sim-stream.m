#import <Foundation/Foundation.h>
#import <CoreGraphics/CoreGraphics.h>
#import <IOSurface/IOSurface.h>
#import <CoreVideo/CoreVideo.h>
#import <CoreMedia/CoreMedia.h>
#import <VideoToolbox/VideoToolbox.h>
#import <objc/runtime.h>
#import <objc/message.h>
#import <dlfcn.h>
#import <signal.h>
#import <unistd.h>
#import <errno.h>
#import <xpc/xpc.h>
#import <mach/mach.h>

static const uint8_t kStartCode[4] = { 0x00, 0x00, 0x00, 0x01 };
static const int kMaxDimension = 1440;
static const uint64_t kMinFrameIntervalNs = 15000000ULL; // ~60 FPS cap

static dispatch_queue_t g_encodeQueue;
static VTCompressionSessionRef g_vt = NULL;
static IOSurfaceRef g_surface = NULL;
static int g_srcW = 0, g_srcH = 0;
static int g_sentW = 0, g_sentH = 0;
static NSData *g_lastConfig = nil;
static BOOL g_wroteMagic = NO;
static uint64_t g_startNs = 0;
static uint64_t g_lastEncodeNs = 0;
static BOOL g_pendingFlush = NO;
static uint64_t g_trailGen = 0;
static volatile sig_atomic_t g_stopping = 0;

static void putBE32(uint8_t *dst, uint32_t v) {
  dst[0] = (uint8_t)((v >> 24) & 0xff);
  dst[1] = (uint8_t)((v >> 16) & 0xff);
  dst[2] = (uint8_t)((v >> 8) & 0xff);
  dst[3] = (uint8_t)(v & 0xff);
}

static void putBE64(uint8_t *dst, uint64_t v) {
  putBE32(dst, (uint32_t)(v >> 32));
  putBE32(dst + 4, (uint32_t)(v & 0xffffffff));
}

static BOOL writeAll(const void *buf, size_t len) {
  const uint8_t *p = (const uint8_t *)buf;
  while (len > 0) {
    ssize_t n = write(STDOUT_FILENO, p, len);
    if (n < 0) {
      if (errno == EINTR) continue;
      g_stopping = 1;
      _exit(0);
    }
    if (n == 0) {
      g_stopping = 1;
      _exit(0);
    }
    p += n;
    len -= (size_t)n;
  }
  return YES;
}

static void vtOutputCallback(void *refCon, void *sourceFrameRefCon, OSStatus status,
                             VTEncodeInfoFlags infoFlags, CMSampleBufferRef sampleBuffer) {
  if (g_stopping || status != noErr || !sampleBuffer) return;
  CMFormatDescriptionRef fmt = CMSampleBufferGetFormatDescription(sampleBuffer);
  CMBlockBufferRef block = CMSampleBufferGetDataBuffer(sampleBuffer);
  if (!fmt || !block) return;

  BOOL isKey = YES;
  CFArrayRef attachments = CMSampleBufferGetSampleAttachmentsArray(sampleBuffer, false);
  if (attachments && CFArrayGetCount(attachments) > 0) {
    CFDictionaryRef dict = CFArrayGetValueAtIndex(attachments, 0);
    if (CFDictionaryContainsKey(dict, kCMSampleAttachmentKey_NotSync)) {
      isKey = !CFBooleanGetValue(CFDictionaryGetValue(dict, kCMSampleAttachmentKey_NotSync));
    }
  }

  if (!g_wroteMagic) {
    writeAll("h264", 4);
    g_wroteMagic = YES;
  }

  CMVideoDimensions dims = CMVideoFormatDescriptionGetDimensions(fmt);
  if (dims.width != g_sentW || dims.height != g_sentH) {
    uint8_t header[12] = { 0 };
    header[0] = 0x80;
    putBE32(header + 4, (uint32_t)dims.width);
    putBE32(header + 8, (uint32_t)dims.height);
    writeAll(header, sizeof(header));
    g_sentW = dims.width;
    g_sentH = dims.height;
    g_lastConfig = nil;
  }

  int nalLengthSize = 4;
  size_t paramCount = 0;
  CMVideoFormatDescriptionGetH264ParameterSetAtIndex(fmt, 0, NULL, NULL, &paramCount, &nalLengthSize);
  if (nalLengthSize < 1 || nalLengthSize > 4) nalLengthSize = 4;

  if ((isKey || !g_lastConfig) && paramCount > 0) {
    NSMutableData *config = [NSMutableData dataWithCapacity:128];
    for (size_t i = 0; i < paramCount; i++) {
      const uint8_t *ps = NULL;
      size_t psLen = 0;
      if (CMVideoFormatDescriptionGetH264ParameterSetAtIndex(fmt, i, &ps, &psLen, NULL, NULL) == noErr && ps && psLen > 0) {
        [config appendBytes:kStartCode length:4];
        [config appendBytes:ps length:psLen];
      }
    }
    if (config.length > 0 && (!g_lastConfig || ![g_lastConfig isEqualToData:config])) {
      uint8_t header[12] = { 0 };
      header[0] = 0x40;
      putBE32(header + 8, (uint32_t)config.length);
      writeAll(header, sizeof(header));
      writeAll(config.bytes, config.length);
      g_lastConfig = [config copy];
    }
  }

  if (!g_lastConfig) return;

  size_t totalLen = CMBlockBufferGetDataLength(block);
  if (totalLen == 0) return;
  NSMutableData *avcc = [NSMutableData dataWithLength:totalLen];
  if (CMBlockBufferCopyDataBytes(block, 0, totalLen, avcc.mutableBytes) != kCMBlockBufferNoErr) return;

  const uint8_t *src = (const uint8_t *)avcc.bytes;
  NSMutableData *annexB = [NSMutableData dataWithCapacity:totalLen + 64];
  size_t offset = 0;
  while (offset + (size_t)nalLengthSize <= totalLen) {
    uint32_t nalLen = 0;
    for (int i = 0; i < nalLengthSize; i++) nalLen = (nalLen << 8) | src[offset + i];
    offset += (size_t)nalLengthSize;
    if (nalLen == 0 || offset + nalLen > totalLen) break;
    [annexB appendBytes:kStartCode length:4];
    [annexB appendBytes:src + offset length:nalLen];
    offset += nalLen;
  }
  if (annexB.length == 0) return;

  CMTime pts = CMSampleBufferGetPresentationTimeStamp(sampleBuffer);
  uint64_t ptsUs = 0;
  if (CMTIME_IS_NUMERIC(pts) && pts.timescale > 0) {
    double seconds = CMTimeGetSeconds(pts);
    if (seconds > 0) ptsUs = (uint64_t)(seconds * 1000000.0);
  }
  uint64_t flagsAndPts = ptsUs & ((1ULL << 61) - 1);
  if (isKey) flagsAndPts |= (1ULL << 61);

  uint8_t header[12] = { 0 };
  putBE64(header, flagsAndPts);
  putBE32(header + 8, (uint32_t)annexB.length);
  writeAll(header, sizeof(header));
  writeAll(annexB.bytes, annexB.length);
}

static void ensureEncoder(int w, int h) {
  if (g_vt && g_srcW == w && g_srcH == h) return;
  if (g_vt) {
    VTCompressionSessionInvalidate(g_vt);
    CFRelease(g_vt);
    g_vt = NULL;
  }
  int outW = w, outH = h;
  int longest = w > h ? w : h;
  if (longest > kMaxDimension) {
    double scale = (double)kMaxDimension / (double)longest;
    outW = ((int)(w * scale)) & ~1;
    outH = ((int)(h * scale)) & ~1;
  } else {
    outW = w & ~1;
    outH = h & ~1;
  }
  if (outW < 2) outW = 2;
  if (outH < 2) outH = 2;

  OSStatus st = VTCompressionSessionCreate(NULL, outW, outH, kCMVideoCodecType_H264,
                                           NULL, NULL, NULL, vtOutputCallback, NULL, &g_vt);
  if (st != noErr || !g_vt) {
    fprintf(stderr, "VTCompressionSessionCreate failed: %d\n", (int)st);
    g_vt = NULL;
    return;
  }
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_RealTime, kCFBooleanTrue);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_AllowFrameReordering, kCFBooleanFalse);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_AllowTemporalCompression, kCFBooleanTrue);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_ProfileLevel, kVTProfileLevel_H264_ConstrainedBaseline_AutoLevel);
  int maxDelay = 1;
  CFNumberRef delayNum = CFNumberCreate(NULL, kCFNumberIntType, &maxDelay);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_MaxFrameDelayCount, delayNum);
  CFRelease(delayNum);
  int maxKey = 30;
  CFNumberRef keyNum = CFNumberCreate(NULL, kCFNumberIntType, &maxKey);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_MaxKeyFrameInterval, keyNum);
  CFRelease(keyNum);
  int fps = 60;
  CFNumberRef fpsNum = CFNumberCreate(NULL, kCFNumberIntType, &fps);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_ExpectedFrameRate, fpsNum);
  CFRelease(fpsNum);
  int bitrate = 6000000;
  CFNumberRef brNum = CFNumberCreate(NULL, kCFNumberIntType, &bitrate);
  VTSessionSetProperty(g_vt, kVTCompressionPropertyKey_AverageBitRate, brNum);
  CFRelease(brNum);
  VTCompressionSessionPrepareToEncodeFrames(g_vt);
  g_srcW = w;
  g_srcH = h;
}

static void encodeCurrentSurface(BOOL forceKey) {
  if (g_stopping || !g_surface) return;
  int w = (int)IOSurfaceGetWidth(g_surface);
  int h = (int)IOSurfaceGetHeight(g_surface);
  if (w < 2 || h < 2) return;
  ensureEncoder(w, h);
  if (!g_vt) return;

  CVPixelBufferRef pb = NULL;
  if (CVPixelBufferCreateWithIOSurface(NULL, g_surface, NULL, &pb) != kCVReturnSuccess || !pb) return;
  uint64_t nowNs = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);
  g_lastEncodeNs = nowNs;
  int64_t ptsUs = (int64_t)((nowNs - g_startNs) / 1000ULL);
  CMTime pts = CMTimeMake(ptsUs, 1000000);

  CFDictionaryRef frameProps = NULL;
  if (forceKey) {
    const void *keys[] = { kVTEncodeFrameOptionKey_ForceKeyFrame };
    const void *vals[] = { kCFBooleanTrue };
    frameProps = CFDictionaryCreate(NULL, keys, vals, 1, &kCFTypeDictionaryKeyCallBacks, &kCFTypeDictionaryValueCallBacks);
  }
  VTCompressionSessionEncodeFrame(g_vt, pb, pts, kCMTimeInvalid, frameProps, NULL, NULL);
  if (frameProps) CFRelease(frameProps);
  CFRelease(pb);
}

static void scheduleTrailingFlush(uint64_t delayMs) {
  uint64_t gen = ++g_trailGen;
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(delayMs * 1000000ULL)), g_encodeQueue, ^{
    if (g_stopping || !g_surface || g_trailGen != gen) return;
    // Emit a trailing IDR frame so Chromium's VideoToolbox VideoDecoder flushes its DPB immediately.
    encodeCurrentSurface(YES);
  });
}

static void scheduleEncode(BOOL forceKey) {
  dispatch_async(g_encodeQueue, ^{
    if (g_stopping || !g_surface) return;
    uint64_t nowNs = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);
    if (forceKey || nowNs - g_lastEncodeNs >= kMinFrameIntervalNs) {
      g_pendingFlush = NO;
      encodeCurrentSurface(forceKey);
      scheduleTrailingFlush(forceKey ? 35 : 55);
      return;
    }
    if (g_pendingFlush) return;
    g_pendingFlush = YES;
    uint64_t delayNs = kMinFrameIntervalNs - (nowNs - g_lastEncodeNs);
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)delayNs), g_encodeQueue, ^{
      if (g_stopping || !g_pendingFlush) return;
      g_pendingFlush = NO;
      encodeCurrentSurface(NO);
      scheduleTrailingFlush(55);
    });
  });
}

static id findActiveDisplayDescriptor(id device) {
  id io = ((id (*)(id, SEL))objc_msgSend)(device, NSSelectorFromString(@"io"));
  if (!io) return nil;
  NSArray *ports = ((id (*)(id, SEL))objc_msgSend)(io, NSSelectorFromString(@"ioPorts"));
  id fallback = nil;
  for (id port in ports) {
    id desc = ((id (*)(id, SEL))objc_msgSend)(port, NSSelectorFromString(@"descriptor"));
    if (!desc) continue;
    if (![desc respondsToSelector:NSSelectorFromString(@"framebufferSurface")]) continue;
    id surf = ((id (*)(id, SEL))objc_msgSend)(desc, NSSelectorFromString(@"framebufferSurface"));
    if (surf) return desc;
    if (!fallback) fallback = desc;
  }
  return fallback;
}

static const char *services[] = {
  "com.apple.coredevice.feature.remote.universalhidservice",
  "com.apple.coredevice.feature.remote.hid.button",
  "com.apple.coredevice.feature.remote.hid.keyboard",
};

// Each helper owns one simulator's ports for its entire lifetime.
static xpc_connection_t connectInput(id device, int index) {
  xpc_endpoint_t (*endpoint)(mach_port_t) = dlsym(RTLD_DEFAULT, "xpc_endpoint_create_mach_port_4sim");
  void (*enable)(xpc_connection_t) = dlsym(RTLD_DEFAULT, "xpc_connection_enable_sim2host_4sim");
  SEL lookup = NSSelectorFromString(@"lookup:error:");
  if (!endpoint || !enable || ![device respondsToSelector:lookup]) return nil;
  NSError *err = nil;
  mach_port_t port = ((mach_port_t (*)(id, SEL, id, NSError **))objc_msgSend)(
    device, lookup, [NSString stringWithUTF8String:services[index]], &err);
  if (!MACH_PORT_VALID(port)) return nil;
  xpc_endpoint_t ep = endpoint(port);
  if (!ep) return nil;
  xpc_connection_t channel = xpc_connection_create_from_endpoint(ep);
  if (!channel) return nil;
  enable(channel);
  xpc_connection_set_target_queue(channel, dispatch_get_global_queue(0, 0));
  xpc_connection_set_event_handler(channel, ^(xpc_object_t event) {
    if (xpc_get_type(event) == XPC_TYPE_ERROR) _exit(1);
  });
  xpc_connection_resume(channel);
  return channel;
}

static xpc_object_t inputEvent(int index, xpc_object_t payload) {
  xpc_object_t event = xpc_dictionary_create_empty();
  xpc_dictionary_set_string(event, "featureIdentifier", services[index]);
  xpc_dictionary_set_string(event, "messageType", index == 0 ? "Request" :
    index == 1 ? "IndigoButtonEvent" : "IndigoKeyboardButtonEvent");
  xpc_dictionary_set_value(event, "payload", payload);
  return event;
}

static int runInput(id device) {
  xpc_connection_t channels[3];
  for (int i = 0; i < 3; i++) {
    channels[i] = connectInput(device, i);
    if (!channels[i]) return 1;
  }
  xpc_object_t query = xpc_dictionary_create_empty();
  xpc_dictionary_set_value(query, "connectedServices", xpc_dictionary_create_empty());
  xpc_object_t reply = xpc_connection_send_message_with_reply_sync(channels[0], inputEvent(0, query));
  if (xpc_get_type(reply) != XPC_TYPE_DICTIONARY) return 1;
  // Service 257 is the primary touchscreen. Unsupported runtimes use AXe.
  xpc_object_t list = xpc_dictionary_get_array(reply, "connectedServices");
  bool found = false;
  if (list) {
    for (size_t i = 0; i < xpc_array_get_count(list); i++) {
      xpc_object_t service = xpc_array_get_dictionary(list, i);
      if (service && xpc_dictionary_get_uint64(service, "_ServiceID") == 257) found = true;
    }
  }
  if (!found) return 1;
  puts("ready");
  fflush(stdout);
  char line[128];
  while (fgets(line, sizeof(line), stdin)) {
    @autoreleasepool {
      unsigned phase, code, x, y;
      int index;
      xpc_object_t payload = xpc_dictionary_create_empty();
      if (sscanf(line, "touch %u %u %u", &phase, &x, &y) == 3) {
        index = 0;
        // Main touchscreen report: one contact, five slots, 16-bit coordinates,
        // contact identity 2 and a 48-bit monotonic timestamp (little endian).
        uint8_t report[58] = {9, 1, 5, phase == 2 ? 2 : 0xc2, x, x >> 8, y, y >> 8};
        report[40] = 2;
        uint64_t time = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);
        memcpy(report + 44, &time, 6);
        xpc_object_t send = xpc_dictionary_create_empty();
        xpc_dictionary_set_data(send, "_0", report, sizeof(report));
        xpc_dictionary_set_uint64(send, "_1", 257);
        xpc_dictionary_set_value(payload, "send", send);
      } else {
        if (sscanf(line, "button %u %u", &phase, &code) == 2) index = 1;
        else if (sscanf(line, "key %u %u", &phase, &code) == 2) index = 2;
        else return 1;
        xpc_dictionary_set_uint64(payload, "usagePage", index == 1 ? 12 : 7);
        xpc_dictionary_set_uint64(payload, "usageCode", code);
        xpc_dictionary_set_uint64(payload, "state", phase);
      }
      xpc_connection_send_message(channels[index], inputEvent(index, payload));
    }
  }
  return 0;
}

int main(int argc, char **argv) {
  @autoreleasepool {
    if (argc < 2) {
      fprintf(stderr, "Usage: ios-sim-stream <UDID>\n");
      return 2;
    }
    signal(SIGPIPE, SIG_IGN);
    g_encodeQueue = dispatch_queue_create("dsh.ios.sim.stream", DISPATCH_QUEUE_SERIAL);
    g_startNs = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);

    void *handle = dlopen("/Library/Developer/PrivateFrameworks/CoreSimulator.framework/CoreSimulator", RTLD_LAZY);
    if (!handle) {
      fprintf(stderr, "Failed to load CoreSimulator: %s\n", dlerror());
      return 1;
    }

    Class ctxCls = NSClassFromString(@"SimServiceContext");
    if (!ctxCls) {
      fprintf(stderr, "SimServiceContext unavailable\n");
      return 1;
    }
    NSError *err = nil;
    id ctx = ((id (*)(id, SEL, id, NSError **))objc_msgSend)(
      ctxCls, NSSelectorFromString(@"sharedServiceContextForDeveloperDir:error:"), nil, &err);
    id set = ctx ? ((id (*)(id, SEL, NSError **))objc_msgSend)(
      ctx, NSSelectorFromString(@"defaultDeviceSetWithError:"), &err) : nil;
    NSDictionary *byUdid = set ? ((id (*)(id, SEL))objc_msgSend)(set, NSSelectorFromString(@"devicesByUDID")) : nil;
    NSUUID *targetUuid = [[NSUUID alloc] initWithUUIDString:[NSString stringWithUTF8String:argv[1]]];
    id device = targetUuid ? byUdid[targetUuid] : nil;
    if (!device) {
      fprintf(stderr, "Simulator %s not found\n", argv[1]);
      return 1;
    }

    if (argc == 3 && !strcmp(argv[2], "--input")) return runInput(device);
    id activeDesc = findActiveDisplayDescriptor(device);
    if (!activeDesc) {
      fprintf(stderr, "No active display port on %s\n", argv[1]);
      return 1;
    }

    NSUUID *cbId = [NSUUID UUID];
    SEL fbSel = NSSelectorFromString(@"framebufferSurface");
    id initialSurf = ((id (*)(id, SEL))objc_msgSend)(activeDesc, fbSel);
    if (initialSurf) {
      g_surface = (__bridge IOSurfaceRef)initialSurf;
      CFRetain(g_surface);
      scheduleEncode(YES);
    }

    if ([activeDesc respondsToSelector:NSSelectorFromString(@"registerCallbackWithUUID:ioSurfacesChangeCallback:")]) {
      ((void (*)(id, SEL, id, id))objc_msgSend)(
        activeDesc, NSSelectorFromString(@"registerCallbackWithUUID:ioSurfacesChangeCallback:"), cbId, ^(NSDictionary *surfaces) {
          id surf = ((id (*)(id, SEL))objc_msgSend)(activeDesc, fbSel);
          dispatch_async(g_encodeQueue, ^{
            if (surf) {
              IOSurfaceRef ref = (__bridge IOSurfaceRef)surf;
              if (ref != g_surface) {
                if (g_surface) CFRelease(g_surface);
                g_surface = ref;
                CFRetain(g_surface);
              }
              scheduleEncode(NO);
            }
          });
        });
    }

    if ([activeDesc respondsToSelector:NSSelectorFromString(@"registerCallbackWithUUID:damageRectanglesCallback:")]) {
      ((void (*)(id, SEL, id, id))objc_msgSend)(
        activeDesc, NSSelectorFromString(@"registerCallbackWithUUID:damageRectanglesCallback:"), cbId, ^(NSArray *rects) {
          scheduleEncode(NO);
        });
    }

    dispatch_source_t keepalive = dispatch_source_create(DISPATCH_SOURCE_TYPE_TIMER, 0, 0, g_encodeQueue);
    dispatch_source_set_timer(keepalive, dispatch_time(DISPATCH_TIME_NOW, 1000000000LL), 1000000000ULL, 100000000ULL);
    dispatch_source_set_event_handler(keepalive, ^{
      if (g_stopping || !g_surface) return;
      uint64_t nowNs = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);
      if (nowNs - g_lastEncodeNs >= 900000000ULL) {
        encodeCurrentSurface(NO);
      }
    });
    dispatch_resume(keepalive);

    signal(SIGTERM, SIG_IGN);
    signal(SIGINT, SIG_IGN);
    dispatch_source_t termSrc = dispatch_source_create(DISPATCH_SOURCE_TYPE_SIGNAL, SIGTERM, 0, g_encodeQueue);
    dispatch_source_t intSrc = dispatch_source_create(DISPATCH_SOURCE_TYPE_SIGNAL, SIGINT, 0, g_encodeQueue);
    void (^shutdown)(void) = ^{
      g_stopping = 1;
      if ([activeDesc respondsToSelector:NSSelectorFromString(@"unregisterDamageRectanglesCallbackWithUUID:")]) {
        ((void (*)(id, SEL, id))objc_msgSend)(activeDesc, NSSelectorFromString(@"unregisterDamageRectanglesCallbackWithUUID:"), cbId);
      }
      if ([activeDesc respondsToSelector:NSSelectorFromString(@"unregisterIOSurfacesChangeCallbackWithUUID:")]) {
        ((void (*)(id, SEL, id))objc_msgSend)(activeDesc, NSSelectorFromString(@"unregisterIOSurfacesChangeCallbackWithUUID:"), cbId);
      }
      if (g_vt) { VTCompressionSessionInvalidate(g_vt); CFRelease(g_vt); g_vt = NULL; }
      if (g_surface) { CFRelease(g_surface); g_surface = NULL; }
      _exit(0);
    };
    dispatch_source_set_event_handler(termSrc, shutdown);
    dispatch_source_set_event_handler(intSrc, shutdown);
    dispatch_resume(termSrc);
    dispatch_resume(intSrc);

    [[NSRunLoop currentRunLoop] run];
  }
  return 0;
}

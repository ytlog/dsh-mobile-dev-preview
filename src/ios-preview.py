"""Persistent Instruments capture and optional input for USB iPhones."""
import asyncio
import base64
import json
import re
import struct
import sys
import threading
import time
from contextlib import AsyncExitStack

from pymobiledevice3.lockdown import create_using_usbmux
from pymobiledevice3.remote.core_device.hid_service import IndigoHIDService
from pymobiledevice3.remote.userspace_tunnel import UserspaceRsdTunnel
from pymobiledevice3.services.dvt.instruments.dvt_provider import DvtProvider
from pymobiledevice3.services.dvt.instruments.screenshot import Screenshot
from pymobiledevice3.services.wda import WdaServiceClient


def status(value):
    print("MDP " + value, file=sys.stderr, flush=True)


async def controller(stack, provider, remote):
    # Probe only the selected device. Never replace an active test session.
    wda = WdaServiceClient(provider, timeout=3)
    try:
        info = await asyncio.wait_for(wda.get_status(), 2)
        value = info.get("value") or {}
        session = info.get("sessionId") or value.get("sessionId")
        if session and re.fullmatch(r"[a-zA-Z0-9_.-]{1,128}", session):
            return "wda", wda, session
        if not session and value.get("ready") and "build" in value:
            return "wda", wda, None
    except Exception:
        pass
    if remote:
        try:
            hid = await asyncio.wait_for(stack.enter_async_context(IndigoHIDService(provider)), 3)
            return "hid", hid, None
        except Exception:
            pass
    return "view", None, None


async def gesture(wda, session, start, end, duration):
    path = "/session/" + session
    try:
        size = (await wda._request_json("GET", path + "/window/rect"))["value"]
    except Exception:
        size = await wda.get_window_size(session)

    def move(point, delay):
        return {"type": "pointerMove", "origin": "viewport", "duration": delay,
                "x": round(point["x"] * (size["width"] - 1)),
                "y": round(point["y"] * (size["height"] - 1))}

    tap = abs(start["x"] - end["x"]) + abs(start["y"] - end["y"]) < 0.009
    actions = [move(start, 0), {"type": "pointerDown", "button": 0},
               {"type": "pause", "duration": duration} if tap else move(end, duration),
               {"type": "pointerUp", "button": 0}]
    await wda._request_json("POST", path + "/actions", {"actions": [{
        "type": "pointer", "id": "preview", "parameters": {"pointerType": "touch"}, "actions": actions,
    }]})


async def capture_layout(service, session):
    xml = await service.get_source(session)
    picture = await service.get_screenshot(session)
    if len(xml) > 8 * 1024 * 1024 or len(picture) > 16 * 1024 * 1024:
        raise ValueError("Layout too large")
    return {"format": "wda", "xml": xml, "picture": base64.b64encode(picture).decode("ascii"),
            "mime": "image/jpeg" if picture.startswith(b"\xff\xd8") else "image/png"}


async def inputs(kind, service, session):
    loop = asyncio.get_running_loop()
    queue = asyncio.Queue()

    def read_commands():
        for line in sys.stdin.buffer:
            loop.call_soon_threadsafe(queue.put_nowait, line)
        loop.call_soon_threadsafe(queue.put_nowait, None)

    threading.Thread(target=read_commands, daemon=True).start()
    first = None
    owned = False
    try:
        while True:
            raw = await queue.get()
            if not raw or raw == b"close\n":
                return
            if raw == b"layout\n" and kind == "wda":
                try:
                    layout = await asyncio.wait_for(capture_layout(service, session), 8)
                    status("layout " + json.dumps(layout, separators=(",", ":")))
                except Exception:
                    status("layout null")
                continue
            try:
                event = json.loads(raw)
                if kind == "wda" and not session:
                    # Create a session only on actual input to an idle runner.
                    info = await service.get_status()
                    value = info.get("value") or {}
                    session = info.get("sessionId") or value.get("sessionId")
                    if not session and value.get("ready") and "build" in value:
                        session = await service.start_session()
                        owned = True
                    if not session or not re.fullmatch(r"[a-zA-Z0-9_.-]{1,128}", session):
                        session = None
                        owned = False
                        raise RuntimeError("Invalid WDA session")
                if kind == "hid":
                    if event["kind"] == "key":
                        code = {"Home": 64, "Lock": 48, "VolumeUp": 233, "VolumeDown": 234}[event["key"]]
                        await service.send_button(12, code, 1)
                        await asyncio.sleep(0.06)
                        await service.send_button(12, code, 2)
                    else:
                        phase = {"down": 0, "move": 1, "up": 2}[event["phase"]]
                        await service.send_digitizer(event["x"], event["y"], phase)
                elif event["kind"] == "key":
                    await service.press_button(event["key"].lower(), session)
                elif event["phase"] == "down":
                    first = (event, time.monotonic())
                elif event["phase"] == "up" and first:
                    start, at = first
                    first = None
                    duration = min(1500, max(60, round((time.monotonic() - at) * 1000)))
                    await gesture(service, session, start, event, duration)
                status("ok")
            except Exception:
                status("failed")
    finally:
        if owned:
            await asyncio.wait_for(service._request_json("DELETE", "/session/" + session), 1)


def send_frame(picture):
    if not 4 <= len(picture) <= 16 * 1024 * 1024:
        raise ValueError("Invalid image size")
    sys.stdout.buffer.write(struct.pack(">I", len(picture)))
    sys.stdout.buffer.write(picture)
    sys.stdout.buffer.flush()


async def run_controls(stack, provider, remote):
    kind, service, session = await controller(stack, provider, remote)
    status(kind)
    if service:
        await inputs(kind, service, session)
    else:
        await asyncio.Future()  # View-only capture lasts until the host closes the pipe.


async def main(serial, major):
    async with AsyncExitStack() as stack:
        if major >= 17:
            provider = await stack.enter_async_context(UserspaceRsdTunnel(serial=serial, autopair=False))
        else:
            client = await create_using_usbmux(serial=serial, connection_type="USB", autopair=False)
            provider = await stack.enter_async_context(client)
        dvt = await stack.enter_async_context(DvtProvider(provider))
        screen = await stack.enter_async_context(Screenshot(dvt))
        picture = await screen.get_screenshot()
        status("video")
        task = asyncio.create_task(run_controls(stack, provider, major >= 17))
        loop = asyncio.get_running_loop()
        try:
            while not task.done():
                # Wait for the pipe before taking another frame. A slow viewer must
                # not accumulate full-resolution images or block the input task.
                start = time.monotonic()
                await loop.run_in_executor(None, send_frame, picture)
                await asyncio.sleep(max(0, 1 / 15 - (time.monotonic() - start)))
                picture = await asyncio.wait_for(screen.get_screenshot(), 10)
        finally:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], int(sys.argv[2])))

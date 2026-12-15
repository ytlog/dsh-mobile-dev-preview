"""Run the production USB bridge against in-memory phone services."""
import asyncio
import runpy
import sys
from types import ModuleType

script, serial, major = sys.argv[1:]
assert major == "18"


class Service:
    def __init__(self, *args, **kwargs):
        if "serial" in kwargs:
            assert kwargs["serial"] == serial

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        pass

    async def get_source(self, session):
        assert session in ("external", "owned")
        return '<XCUIElementTypeApplication width="401" height="801"/>'

    async def get_screenshot(self, session=None):
        return b"\x89PNG"

    async def get_status(self):
        if serial == "idle":
            return {"value": {"ready": True, "build": {}}}
        if serial == "slow":
            await asyncio.sleep(0.6)
        elif serial != "wda":
            raise ConnectionError()
        return {"sessionId": "external"}

    async def start_session(self):
        assert serial == "idle"
        return "owned"

    async def _request_json(self, method, path, body=None):
        if serial == "idle":
            assert path.startswith("/session/owned")
            if method == "DELETE":
                print("MDP released", file=sys.stderr, flush=True)
                return {}
            path = path.replace("owned", "external")
        if path == "/session/external/window/rect":
            return {"value": {"width": 401, "height": 801}}
        assert method == "POST" and path == "/session/external/actions"
        actions = body["actions"][0]["actions"]
        assert actions[0]["x"] == 100 and actions[2]["y"] == 600


class HID(Service):
    async def __aenter__(self):
        if serial != "hid":
            raise ConnectionError()
        return self

    async def send_digitizer(self, x, y, phase):
        assert (x, y, phase) in [(0.25, 0.5, 0), (0.5, 0.75, 2)]


for name, symbol in [
    ("lockdown", "create_using_usbmux"),
    ("remote.core_device.hid_service", "IndigoHIDService"),
    ("remote.userspace_tunnel", "UserspaceRsdTunnel"),
    ("services.dvt.instruments.dvt_provider", "DvtProvider"),
    ("services.dvt.instruments.screenshot", "Screenshot"),
    ("services.wda", "WdaServiceClient"),
]:
    module = ModuleType(name)
    setattr(module, symbol, HID if symbol == "IndigoHIDService" else Service)
    sys.modules["pymobiledevice3." + name] = module

sys.argv = [script, serial, major]
runpy.run_path(script, run_name="__main__")

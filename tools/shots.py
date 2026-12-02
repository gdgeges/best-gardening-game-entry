#!/usr/bin/env python3
"""shots.py - photograph Sunpatch Garden with headless Chromium.

Each picture in shots.json is the game's own canvas, rendered by its own
code from a bot-grown state (see poseShot in game/src/main.js), saved as
a JPEG under screenshots/. Nothing is edited or composited.
"""
import json
import pathlib

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = pathlib.Path.home() / ".cache/ms-playwright/chromium-1248/chrome-linux64/chrome"
BASE = "http://127.0.0.1:8123/"

shots = json.loads((ROOT / "shots.json").read_text())
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=str(CHROME),
        args=["--no-proxy-server", "--force-device-scale-factor=1"],
    )
    page = browser.new_page(viewport={"width": 1040, "height": 760})
    for shot in shots:
        page.goto(BASE + shot["query"], wait_until="networkidle")
        page.wait_for_timeout(700)
        canvas = page.locator("#game")
        canvas.screenshot(
            path=str(ROOT / "screenshots" / shot["name"]),
            type="jpeg",
            quality=85,
        )
        print("took", shot["name"])
    browser.close()

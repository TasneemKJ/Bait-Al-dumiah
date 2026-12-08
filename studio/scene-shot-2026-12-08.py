#!/usr/bin/env python3
"""Title and the first room on a fresh session at 2x (asset placement pass). Reads no saved game."""
import os, subprocess, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'studio', 'play', 'evidence')
env = dict(os.environ, PORT='4315')
p = subprocess.Popen(['node','scripts/serve.mjs'], cwd=ROOT, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True); time.sleep(4)
try:
    with sync_playwright() as pw:
        b = pw.webkit.launch(); pg = b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, locale='ar')
        pg.goto('http://127.0.0.1:4315/'); pg.wait_for_timeout(7000); pg.screenshot(path=f'{OUT}/2026-12-08-scene-title.png')
        print([x.inner_text()[:30] for x in pg.locator('button:visible').all()])
        pg.locator('button:visible').first.click(); pg.wait_for_timeout(7000); pg.screenshot(path=f'{OUT}/2026-12-08-scene-room1.png'); b.close()
finally:
    p.terminate()

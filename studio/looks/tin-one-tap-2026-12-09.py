# Usage: python3 studio/looks/tin-one-tap-2026-12-09.py <save.json with tea served (cares 1)>.
# Blind run 2026-12-08-22-24 tapped the mint tin at 232,368 and needed a second tap. Replays its taps on a fresh house.
import sys, subprocess, time
sys.path.insert(0, 'scripts')
from playwright.sync_api import sync_playwright
from game_entry import enter_game
srv = subprocess.Popen(['node', 'scripts/serve.mjs', 'dist'], env={**__import__('os').environ, 'PORT': '4337'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
        pg = b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=2, has_touch=True)
        save = open(sys.argv[1]).read() if len(sys.argv) > 1 else None
        if save: pg.add_init_script('localStorage.getItem("bait-al-dumiah.v1")||localStorage.setItem("bait-al-dumiah.v1",'+repr(save)+')')
        pg.goto('http://127.0.0.1:4337/?debug=1'); enter_game(pg); pg.wait_for_timeout(2500)
        pg.screenshot(path='/tmp/bd-before.png') if False else None
        pg.mouse.click(197, 567); pg.wait_for_timeout(1200)   # the green mint tin in this camera (the critic hit it at 232,368 in theirs), once
        pg.screenshot(path='studio/play/evidence/2026-12-09-tin-one-tap.png')
        print(pg.evaluate("()=>JSON.stringify(window.dollhouse?.state?.().story)"))
        b.close()
finally:
    srv.terminate()

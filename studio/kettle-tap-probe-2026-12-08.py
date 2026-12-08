# Reproduce the 21:50 critic's "tapping the kettle gave no visible feedback": one tap, then a second, on a phone.
import json, sys
sys.path.insert(0, 'scripts')
from playwright.sync_api import sync_playwright
from game_entry import enter_game
import house_routes
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    pg = b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=2)
    pg.goto('http://127.0.0.1:4337/?debug=1'); enter_game(pg)
    for room, key in [('kitchen', 'prop:kettle')]:
        house_routes.focus_room(pg, room); pg.wait_for_timeout(1500)
        # the kettle is a nook, not an object: project its centre to the screen
        pt = {'x': 308, 'y': 556}   # the pink kettle on the stove in the opening house view
        print('kettle', pt)
        for n in (1, 2, 3):
            pg.mouse.click(pt['x'], pt['y']); pg.wait_for_timeout(250)
            pg.screenshot(path=f'studio/play/evidence/2026-12-08-kettle-tap-{n}.png')
            print(n, pg.evaluate("()=>({sheet:!!document.querySelector('[role=dialog]:not([hidden]), .sheet.open, #sheet:not([hidden])'),title:document.querySelector('#sheet-title')?.textContent||null})"))
            pg.wait_for_timeout(1300)
    b.close()

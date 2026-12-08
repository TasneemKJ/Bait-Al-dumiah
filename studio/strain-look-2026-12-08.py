"""Look (Q6) at the pulled thread: hold the needle on the seam, then drift it off toward the corridor's edge.
Serve dist first (PORT=4538 node scripts/serve.mjs dist). Writes studio/play/evidence/2026-12-08-strain-{calm,taut}.png."""
import math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from playwright.sync_api import sync_playwright
import house_routes
from game_entry import enter_game
from stitch_gestures import NeedleDrag, stitch_ready, stitch_status

OUT = ROOT / 'studio' / 'play' / 'evidence'
with sync_playwright() as p:
    b = p.webkit.launch()
    page = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page.goto('http://127.0.0.1:4538/?debug=1')
    enter_game(page)
    house_routes.focus_room(page, 'studio')
    for _ in range(2):
        pt = next(o for o in page.evaluate('window.dollhouse.objects()') if o['key'] == 'prop:sewing-machine')
        page.mouse.click(pt['x'], pt['y']); page.wait_for_timeout(1200)
    stitch_ready(page)
    s = stitch_status(page); sec = s['sections'][0]; a, c = sec[0], sec[1]
    d = NeedleDrag(page).down()
    mid = (a[0] + (c[0] - a[0]) * .35, a[1] + (c[1] - a[1]) * .35)
    d.move_to(*mid); page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / '2026-12-08-strain-calm.png'))
    calm = page.evaluate('window.dollhouse.stitch()')
    L = math.hypot(c[0] - a[0], c[1] - a[1]); nx, ny = -(c[1] - a[1]) / L, (c[0] - a[0]) / L
    far = (a[0] + (c[0] - a[0]) * .5 + nx * .13, a[1] + (c[1] - a[1]) * .5 + ny * .13)
    d.move_to(*far); page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / '2026-12-08-strain-taut.png'))
    taut = page.evaluate('window.dollhouse.stitch()')
    print({'calm': [round(calm['strain'], 2), calm['loose'], round(calm['distance'], 3)],
           'taut': [round(taut['strain'], 2), taut['loose'], round(taut['distance'], 3)]})
    b.close()

#!/usr/bin/env python3
"""Drives Bait-Al-dumiah to its rating ask with the app bridge mocked and counts requestReview posts. Pass: ASKS 1, no errors.
Runs on: dev server, seeded save: its test seam is not in the build. Python Playwright with WebKit. Screens go to a temp folder."""
import json, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = tempfile.mkdtemp()

def run(cwd, cmd, url, handler, boot, drive, port):
    p=subprocess.Popen(cmd+['--host','127.0.0.1','--port',str(port),'--strictPort'],cwd=cwd,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(4)
    try:
      with sync_playwright() as pw:
        b=pw.webkit.launch(); pg=b.new_page(viewport={'width':390,'height':844},locale='ar'); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"window.__sent=[];window.webkit={{messageHandlers:{{{handler}:{{postMessage:m=>window.__sent.push(m)}}}}}};"+boot)
        pg.goto(f'http://127.0.0.1:{port}/{url}'); pg.wait_for_timeout(6000)
        asks=lambda: sum(m['type']=='requestReview' for m in pg.evaluate('window.__sent'))
        drive(pg,asks); print('ASKS',asks(),'ERRORS',errs[:3]); b.close()
    finally: p.terminate()

def skip(pg):
    for i in range(6):
        for n in ('العب','واصل','تخطّ','تخطي','Skip','ابدأ','ادخل','متابعة'):
            l=pg.get_by_role('button',name=n)
            if l.count() and l.first.is_visible(): l.first.click(); pg.wait_for_timeout(1200)
def drive(pg,asks):
    skip(pg); pg.screenshot(path=os.path.join(OUT, 'bait0.png'))
    pg.evaluate("window.__baitAlDumiahSave()")
    keys=pg.evaluate("Object.keys(localStorage)"); print(keys)
    raw=pg.evaluate("localStorage.getItem('bait-al-dumiah.v1')"); d=json.loads(raw); print(list(d)[:30])
    s=d.get('state',d)
    print(s['mischief'], s.get('day'), s.get('elapsed'))
    s['mischief'].update(item='teaspoon',spot='kettle',nights=1,takenDay=s['day'],takenAt=s['elapsed'],lastDay=s['day'])
    pg.evaluate("v=>{const w=localStorage.setItem.bind(localStorage); window.__baitAlDumiahSave=null; w('seed',v)}", json.dumps(d))
    pg.add_init_script("if(localStorage.seed){localStorage.setItem('bait-al-dumiah.v1',localStorage.seed);localStorage.removeItem('seed')}")
    pg.reload(); pg.wait_for_timeout(6000); skip(pg)
    m=pg.evaluate("dollhouse.mischief()"); print(m['missing'])
    pg.screenshot(path=os.path.join(OUT, 'bait1.png'))
    def tap():
        sp=next(x for x in pg.evaluate("dollhouse.mischief()")['spots'] if x['key']=='kettle'); pg.mouse.click(sp['x'],sp['y']); pg.wait_for_timeout(2500)
    for n in range(3):
        tap(); m=pg.evaluate("dollhouse.mischief()")['missing']
        if not m: break
    pg.screenshot(path=os.path.join(OUT, 'bait2.png')); print('still missing', m, 'asks now', asks()); pg.wait_for_timeout(14000)
run(ROOT,['sh','-c','PORT=4303 exec node scripts/serve.mjs','x'],'?debug=1','baitaldumiah',"",drive,4303)

"""Focused browser regression: standalone Case002 common CSS and criminal archive.
Uses ten actual engine-generated, validated terminal fixtures in isolated browser contexts.
No real user storage and no replay of the expensive full legacy suite."""
from pathlib import Path
from functools import partial
from contextlib import suppress
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json, subprocess, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tests/criminal"))
from chronicle_contract import assert_chronicle, assert_common_rewards
OUT=ROOT/"work/case003-review"; OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def copyfile(self, source, outputfile):
        with suppress(BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            super().copyfile(source, outputfile)
def serve(path):
    s=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(path)))
    Thread(target=s.serve_forever,daemon=True).start()
    return s,f"http://127.0.0.1:{s.server_port}"
def tap(p,selector):
    loc=p.locator(selector).first
    loc.scroll_into_view_if_needed();loc.tap()
subprocess.run(["node","tests/criminal/playthroughs.js"],cwd=ROOT,check=True)
plans=json.loads((ROOT/"work/criminal/playthroughs.json").read_text(encoding="utf-8"))
attempts=[a for group in plans.values() for a in group.values()]
assert len(attempts)==10
ledger={"schemaVersion":2,"attempts":attempts,"rewards":{},"achievements":{}}
for s in attempts:
    ledger["rewards"].setdefault(":".join([s["missionId"],s["heroId"],s["terminalId"]]),s["attemptId"])
    k=("clean:" if s["terminalId"]=="clean" else "remember:")+s["missionId"]
    ledger["achievements"].setdefault(k,s["attemptId"])
assert len(ledger["rewards"])==10
s2,url2=serve(ROOT/"case002-preview-dist")
su,url=serve(ROOT/"campaign-unified-dist")
try:
 with sync_playwright() as pw:
    for name in ["chromium","webkit"]:
        b=getattr(pw,name).launch()
        ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        p=ctx.new_page();p.set_default_timeout(10000);errors=[];missing=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("response",lambda r:missing.append(r.url) if r.status>=400 else None)
        p.goto(url2+"/preview/case002-prototype/index.html")
        p.locator("#caseBriefing").wait_for(state="visible")
        assert p.locator("#caseBriefing .briefing-rule").first.evaluate("e=>getComputedStyle(e).getPropertyValue('--campaign-episode-rule').trim()")
        tap(p,"#briefContinue");tap(p,"#begin")
        assert p.locator("#game").is_visible()
        p.screenshot(path=str(OUT/(name+"-standalone-case002.png")))
        assert not errors,errors;assert not missing,missing
        ctx.close()
        ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
        p=ctx.new_page();p.set_default_timeout(10000);errors=[];missing=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("response",lambda r:missing.append(r.url) if r.status>=400 else None)
        p.goto(url+"/index.html")
        raw=json.dumps(ledger,separators=(",",":"),ensure_ascii=False)
        p.evaluate("s=>localStorage.setItem('birmingham_criminal_v2_ledger',s)",raw)
        assert p.evaluate("()=>CriminalArchive.ledger(localStorage).ok")
        tap(p,"#criminalEntry");tap(p,'[data-action="chronicle"]')
        assert_chronicle(p,tap)
        p.screenshot(path=str(OUT/(name+"-chronicle.png")))
        tap(p,"#homeBtn");tap(p,"#storyStart")
        assert_common_rewards(p)
        assert p.evaluate("()=>localStorage.getItem('birmingham_criminal_v2_ledger')")==raw
        assert not errors,errors;assert not missing,missing
        ctx.close();b.close()
        print(name,"PASS standalone Case002 CSS and current criminal chronicle",flush=True)
finally:
    s2.shutdown();su.shutdown()

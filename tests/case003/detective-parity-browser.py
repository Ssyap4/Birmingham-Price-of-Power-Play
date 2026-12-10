"""Focused three-case touch parity: no user saves and no story replay suite."""
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from contextlib import suppress
import json, subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
DIST=ROOT/"campaign-unified-dist"
OUT=ROOT/"work/detective-parity"
OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def copyfile(self, source, outputfile):
        with suppress(BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            super().copyfile(source,outputfile)
def tap(p,s):
    el=p.locator(s).first
    el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    el.tap()
def saved(p,k): return p.evaluate("k=>localStorage.getItem(k)",k)
def snap(p,name):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    p.screenshot(path=str(OUT/(name+".png")),animations="disabled")
def scene_at_top(p,selector):
    p.wait_for_function("s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=-5&&r.top<160}",arg=selector)

def run(browser,engine,origin,width):
    context=browser.new_context(viewport={"width":width,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    p=context.new_page();p.set_default_timeout(10000);errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.route("https://**/*",lambda r:r.abort())
    p.goto(origin+"/index.html",wait_until="load")
    tap(p,"#districtsCard");tap(p,".map-pin[data-district=small-heath]")
    tap(p,"#launchFirstCase");tap(p,"#heroSelection .hero-begin");tap(p,"#case001Briefing .briefing-start")
    tap(p,"#case001QuickNav [data-go=choices]")
    tap(p,'[data-choice-target=envelope]')
    scene_at_top(p,"#caseScene")
    snap(p,f"{engine}-{width}-001-scene")
    tap(p,'[data-choice-target=widow]')
    scene_at_top(p,"#caseScene")
    raw=saved(p,"birmingham_case_smol_heath_v1_jack")
    y=p.evaluate("scrollY")
    tap(p,"#case001QuickNav [data-go=witnesses]")
    assert p.locator(".v33-shade[data-inline=true] .case001-dossier-person").count()==1
    assert p.locator("#case001QuickNav").is_visible()
    tap(p,"#case001QuickNav [data-go=journal]")
    assert p.locator(".case001-dossier-event").count()>=3
    tap(p,".case001-dossier-event button")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="inventory"
    tap(p,".case001-dossier-back")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="journal"
    tap(p,".v33-close")
    p.wait_for_function("y=>Math.abs(scrollY-y)<5",arg=y)
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    tap(p,"#case001QuickNav [data-go=evidence]")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="inventory"
    assert p.locator(".case-v18-middle .v33-shade").is_visible()
    assert p.locator(".v33-shade").evaluate("e=>getComputedStyle(e).position")=="relative"
    assert p.locator(".v33-window").evaluate("e=>getComputedStyle(e).overflowY")=="visible"
    assert p.locator(".v33-tile .v33-clue-fact").first.is_visible()
    assert p.locator(".v33-tile [data-art-status=approved]").count()==2
    snap(p,f"{engine}-{width}-001-evidence")
    tap(p,".v33-tile")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="deduction"
    assert p.locator(".v33-tile[aria-pressed=true]").count()==1
    snap(p,f"{engine}-{width}-001-board")
    meta=saved(p,"birmingham_case_v20_findings_jack")
    tap(p,".v33-tile[data-id=key]")
    assert p.locator(".v33-tile[aria-pressed=true]").count()==2
    assert saved(p,"birmingham_case_v20_findings_jack")==meta
    tap(p,".case001-check-proof")
    assert p.locator(".v33-result-status").get_attribute("data-saved")=="true"
    assert p.evaluate("JSON.parse(localStorage.getItem('birmingham_case_v20_findings_jack')).deductions.length")==1
    tap(p,".v33-result button")
    assert p.locator(".v33-shade").is_hidden()
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    print(engine,width,"PASS 001 real action, scene anchor, evidence, selection and saved bytes",flush=True)
    p.goto(origin+"/preview/case002-prototype/index.html",wait_until="load")
    tap(p,"#briefContinue");tap(p,"#begin")
    for target in ("P02","A01","A03","A05"): tap(p,f'button.choice[data-to="{target}"]')
    scene_at_top(p,"#storyPanel")
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    tap(p,"#quickNav [data-go=evidence]")
    assert p.locator(".evidence-card .detective-evidence-media").count()==1
    assert p.locator(".evidence-card .detective-evidence-media").get_attribute("data-art-id")=="old_excursion_ticket"
    snap(p,f"{engine}-{width}-002-evidence")
    tap(p,".evidence-to-board")
    assert p.locator(".pair-item[aria-pressed=true]").count()==1
    snap(p,f"{engine}-{width}-002-board")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    assert p.locator(".pair-check-proof").is_disabled()
    # Find another clue through actual enabled scene actions, not by mutating the slot.
    for _ in range(12):
        if p.locator("#pulseEvidence").inner_text().endswith("2"):break
        tap(p,"#quickNav [data-go=choices]")
        tap(p,"button.choice:not([disabled])")
        if int(p.locator("#pulseEvidence").inner_text().split(":")[-1])>=2:break
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    tap(p,"#quickNav [data-go=deductions]")
    assert p.locator(".pair-item").count()>=2
    tap(p,".pair-item")
    tap(p,".pair-item[aria-pressed=false]")
    assert p.locator(".pair-item[aria-pressed=true]").count()==2
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    tap(p,".pair-check-proof")
    assert p.locator(".pair-result").is_visible()
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    print(engine,width,"PASS 002 scene anchor, explicit proof and saved bytes",flush=True)
    p.goto(origin+"/preview/case003/index.html",wait_until="load")
    tap(p,"#briefContinue");tap(p,"#begin")
    assert p.locator("#sceneFinds").is_visible()
    tap(p,"#quickNav [data-go=deductions]")
    assert p.locator("[data-claim=staged]").count()==0
    tap(p,"#quickNav [data-go=evidence]")
    first=p.locator("[data-clue=receipt] img[data-art-status=approved]")
    assert first.count()==1
    assert first.get_attribute("src").endswith("/003/receipt.webp")
    first.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    first.evaluate("el=>el.decode()")
    assert first.evaluate("el=>el.naturalWidth===660&&el.naturalHeight===450")
    snap(p,f"{engine}-{width}-003-evidence")
    def choose(action):
        tap(p,"#quickNav [data-go=choices]");tap(p,f'[data-action="{action}"]')
    choose("continue");choose("glass");choose("continue")
    assert p.locator("#sceneFindLinks").get_by_text("\u041e\u0441\u043a\u043e\u043b\u043a\u0438",exact=False).count()==1
    tap(p,"#quickNav [data-go=evidence]")
    raw=saved(p,"birmingham_case003_draft_v1_jack")
    tap(p,"[data-clue=glass] .evidence-to-board")
    assert p.locator("[data-evidence=glass]").get_attribute("aria-pressed")=="true"
    assert p.locator(".case003-connection-slots .pair-connection-slot").count()==2
    media=p.locator("[data-evidence=glass] .detective-evidence-media")
    assert media.count()==1
    assert media.get_attribute("data-art-id")=="glass"
    assert media.get_attribute("data-art-status") in ("approved","schematic")
    assert p.locator("[data-evidence=glass] img[src*='/scenes/']").count()==0
    assert p.locator(".case003-pair-builder .pair-items").evaluate(
        "e=>getComputedStyle(e).gridTemplateColumns.split(' ').length") == 1
    assert p.locator(".case003-pair-builder .pair-item").evaluate_all(
        "els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)")
    snap(p,f"{engine}-{width}-003-board")
    tap(p,"[data-prove=staged]")
    assert p.locator(".pair-result").is_visible()
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    tap(p,"#toolContent > .reader-return")
    assert p.locator("[data-clue=glass]").is_visible()
    choose("neighbour");choose("continue")
    tap(p,"#quickNav [data-go=evidence]")
    tap(p,"[data-clue=glass] .evidence-to-board")
    tap(p,"[data-evidence=sound]");tap(p,"[data-prove=staged]")
    assert p.locator(".deduction-card.is-proven").count()==1
    raw=saved(p,"birmingham_case003_draft_v1_jack")
    tap(p,"[data-claim-card=staged] .deduction-sources button")
    assert p.locator("[data-clue=glass]").is_visible()
    tap(p,"#toolContent > .reader-return")
    assert p.locator("[data-claim-card=staged].is-proven").is_visible()
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    tap(p,"#quickNav [data-go=journal]")
    assert p.locator("[data-journal-entry]").count()==len(json.loads(raw)["state"]["history"])+1
    assert p.locator("[data-journal-entry]").first.locator(".journal-source").count()>=2
    tap(p,"[data-journal-entry] .journal-source")
    assert p.locator("[data-clue=glass]").is_visible()
    tap(p,"#toolContent > .reader-return")
    assert p.locator("[data-journal-entry]").first.is_visible()
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    # Exercise an exact replay-valid pre-proof state for a three-source chain.
    fixture=json.loads(subprocess.check_output(["node","-e", """
      const cp=require('node:child_process'),e=require('./src/case003/engine-v1');
      const f=JSON.parse(cp.execFileSync(process.execPath,['tests/case003/visual-fixtures.cjs'],{encoding:'utf8'}))[0];
      let state=e.create(f.hero),action;
      for(const h of f.slot.state.history){
        if(h.type==='prove'&&h.evidence.length===3){action=h;break}
        state=h.type==='step'?e.step(state,h.id):e.prove(state,h.id,h.evidence).state;
      }
      if(!action||!e.restore(JSON.stringify(state),f.hero))throw Error('fixture');
      console.log(JSON.stringify({slot:{schema:1,attempt:'qa-three-proof',state,records:[]},action}));
    """],cwd=ROOT,text=True))
    p.evaluate("v=>localStorage.setItem('birmingham_case003_draft_v1_jack',JSON.stringify(v))",fixture["slot"])
    p.reload(wait_until="load")
    tap(p,"#resume")
    tap(p,"#quickNav [data-go=deductions]")
    action=fixture["action"]
    tap(p,f'[data-claim="{action["id"]}"]')
    assert p.locator(".case003-connection-slots .pair-connection-slot").count()==3
    for clue in action["evidence"]:tap(p,f'[data-evidence="{clue}"]')
    assert p.locator(".case003-pair-builder .pair-item[aria-pressed=true]").count()==3
    snap(p,f"{engine}-{width}-003-three-proof")
    tap(p,f'[data-prove="{action["id"]}"]')
    assert p.locator(f'[data-claim-card="{action["id"]}"].is-proven').is_visible()
    persisted=json.loads(saved(p,"birmingham_case003_draft_v1_jack"))
    assert persisted["state"]["history"][-1]==action
    assert not errors,errors
    print(engine,width,"PASS 003 persistent clue, no future claims, links, 2/3 source proofs and saved bytes",flush=True)
    context.close()

if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(DIST)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            for engine,width in (("chromium",390),("webkit",320)):
                browser=getattr(pw,engine).launch()
                run(browser,engine,f"http://127.0.0.1:{server.server_port}",width)
                browser.close()
    finally: server.shutdown()

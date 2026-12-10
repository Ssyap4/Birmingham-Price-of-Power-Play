"""Focused three-case touch parity: no user saves and no story replay suite."""
import argparse
from pathlib import Path
from functools import partial
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from contextlib import suppress
import json, subprocess
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[2]
DIST=ROOT/"campaign-unified-dist"
OUT=ROOT/"work/detective-parity"
OUT.mkdir(parents=True,exist_ok=True)
class LocalServer(ThreadingHTTPServer):
    request_queue_size=128
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def copyfile(self, source, outputfile):
        with suppress(BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            super().copyfile(source,outputfile)
def tap(p,s):
    el=p.locator(s).first
    # Fixed thumb docks are already in view. Give WebKit time to apply a
    # preceding story scroll before it dispatches the next touch.
    el.evaluate("""async el => {
        const fixed = el.closest('#case001QuickNav, #quickNav');
        if (!fixed || getComputedStyle(fixed).position !== 'fixed') {
            el.scrollIntoView({block:'center',behavior:'instant'});
            return;
        }
        await new Promise(resolve => requestAnimationFrame(() =>
            requestAnimationFrame(resolve)));
    }""")
    el.tap()
def saved(p,k): return p.evaluate("k=>localStorage.getItem(k)",k)
def snap(p,name):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    p.screenshot(path=str(OUT/(name+".png")),animations="disabled")
def expect_art(p, selector, relative_path):
    image = p.locator(selector)
    assert image.count() == 1
    assert image.get_attribute("src").endswith(relative_path)
    image.scroll_into_view_if_needed()
    # Scrolling only schedules lazy loading. In WebKit decode() on the
    # pending request can be aborted when that request becomes current.
    p.wait_for_function(
        """([selector,path]) => {
            const img = document.querySelector(selector);
            return img?.complete && img.naturalWidth === 660 && img.naturalHeight === 450 &&
                img.currentSrc.endsWith(path);
        }""", arg=[selector, relative_path]
    )
    assert image.evaluate("""async img => {
        const src = img.currentSrc;
        await img.decode();
        return img.isConnected && img.currentSrc === src &&
            img.naturalWidth === 660 && img.naturalHeight === 450;
    }""")


def dossier_contract(p, case, count):
    scope=p.locator(".v33-shade[data-inline=true] .detective-ui-dossier" if case=="001" else "#caseTools.detective-ui-dossier")
    assert scope.count()==1
    assert scope.locator(".detective-ui-tabs button").all_text_contents()==["УЛИКИ","ВЫВОДЫ","ЛЮДИ","ХОД ДЕЛА"]
    assert scope.locator(".detective-ui-context").is_visible()
    assert scope.locator(".detective-ui-return").is_visible()
    assert scope.locator(".detective-ui-count").inner_text()==f"СОБРАННЫЕ МАТЕРИАЛЫ: {count}"
    actions=scope.locator(".detective-ui-card-action")
    assert actions.count()==count
    assert actions.evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=44&&e.getBoundingClientRect().width>=e.closest('.detective-ui-card,.v33-tile').clientWidth-25)")
    assert scope.locator(".detective-ui-tabs button").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=44)")
    assert scope.locator(".detective-ui-media").evaluate_all("els=>els.every(e=>{const r=e.getBoundingClientRect();return r.width===70&&r.height===52})")

def proof_contract(p,case,count):
    scope=p.locator(".v33-shade[data-inline=true] .detective-ui-dossier" if case=="001" else "#caseTools.detective-ui-dossier")
    slots=scope.locator(".detective-ui-slots:visible")
    assert slots.count()==1
    assert slots.get_attribute("data-slots")==str(count)
    assert slots.locator(".detective-ui-slot").count()==count
    check=scope.locator(".detective-ui-check:visible")
    assert check.count()==1
    assert check.evaluate("e=>e.getBoundingClientRect().height>=44")
    tiles=scope.locator(".v33-tile" if case=="001" else ".detective-ui-tile")
    assert tiles.count()>0
    assert tiles.evaluate_all("els=>els.every(e=>{const r=e.querySelector('.detective-ui-media').getBoundingClientRect();return r.width===70&&r.height===52})")
    bottom=tiles.evaluate_all("els=>Math.max(...els.map(e=>e.getBoundingClientRect().bottom))")
    assert check.bounding_box()["y"]>=bottom-1

def journal_contract(p):
    header=p.locator(".detective-ui-journal-heading:visible")
    assert header.count()==1
    assert header.locator("h3").inner_text()=="Ход расследования"
    metrics=p.locator(".detective-ui-journal-metric:visible")
    assert metrics.count()==3
    assert metrics.locator(".detective-ui-metric-label").all_text_contents()==["Улик в деле","Доказанных выводов","Известных людей"]
    assert p.locator(".detective-ui-journal-action[data-go=choices]").is_visible()
    assert p.locator(".detective-ui-journal-entry:visible").count()>0
    assert p.locator(".detective-ui-journal-entry:visible").first.locator(".detective-ui-journal-last").count()==1
    assert p.locator(".detective-ui-journal-action:visible").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=44)")

def result_contract(p,kind,selector):
    result=p.locator(selector)
    assert result.count()==1
    assert result.get_attribute("data-result")==kind
    assert result.locator(".detective-ui-result-label").is_visible()
    assert result.locator(".detective-ui-result-title").is_visible()
    assert result.evaluate("e=>e.scrollWidth<=e.clientWidth+1")

def reader_contract(p,case):
    root=p.locator("#caseGame" if case=="001" else "#game")
    assert root.get_attribute("class").find("detective-ui-reader")>=0
    assert root.locator(".detective-ui-prose").is_visible()
    assert root.locator(".detective-ui-read-action").is_visible()
    assert root.locator(".detective-ui-decision-action").is_visible()
    buttons=root.locator(".detective-ui-decision:visible")
    assert buttons.count()>0
    assert buttons.evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=44&&e.scrollWidth<=e.clientWidth+1)")
    assert buttons.evaluate_all("els=>els.every(e=>e.disabled===(e.dataset.readerDecision==='locked'))")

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
    reader_contract(p,"001")
    snap(p,f"{engine}-{width}-001-scene")
    raw=saved(p,"birmingham_case_smol_heath_v1_jack")
    assert p.locator("#case001QuickNav [data-go=evidence]").get_attribute("data-unread-count")=="1"
    tap(p,".detective-ui-discovery-link[data-evidence-id=envelope]")
    assert p.locator("#case001QuickNav [data-go=evidence]").get_attribute("data-unread-count")=="0"
    assert p.locator(".v33-shade[data-mode=inventory]").is_visible()
    assert p.locator(".v33-tile[data-id=envelope]").is_visible()
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    tap(p,".v33-close")
    tap(p,".case001-reader-bridge")
    tap(p,'[data-choice-target=widow]')
    p.wait_for_function("() => BirminghamCase.dossierView()?.node === 'widow'")
    scene_at_top(p,"#caseScene")
    raw=saved(p,"birmingham_case_smol_heath_v1_jack")
    # Wait until story image/layout has settled and measure the actual
    # position at the moment of leaving the reader, not an earlier frame.
    p.evaluate("""async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      window.__qaScrollCalls=[];const original=window.scrollTo;
      window.scrollTo=function(...args){const result=original.apply(this,args);window.__qaScrollCalls.push({args,y:scrollY,top:document.querySelector('#caseScene').getBoundingClientRect().top});return result};
      document.querySelector('#case001QuickNav [data-go=witnesses]').addEventListener('click',()=>{
        window.__qaReadingPoint={y:scrollY,top:document.querySelector('#caseScene').getBoundingClientRect().top};
      },{capture:true,once:true});}""")
    tap(p,"#case001QuickNav [data-go=witnesses]")
    point=p.evaluate("window.__qaReadingPoint")
    assert point is not None
    expect(p.locator(".v33-shade[data-inline=true] .case001-dossier-person")).to_have_count(1)
    expect(p.locator("#case001QuickNav")).to_be_visible()
    tap(p,"#case001QuickNav [data-go=journal]")
    assert p.locator(".case001-dossier-event").count()>=3
    journal_contract(p)
    snap(p,f"{engine}-{width}-001-journal")
    tap(p,".case001-dossier-event button")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="inventory"
    tap(p,".case001-dossier-back")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="journal"
    tap(p,".v33-close")
    try:
        p.wait_for_function("point=>Math.abs(document.querySelector('#caseScene').getBoundingClientRect().top-point.top)<5",arg=point)
    except Exception:
        print("READING RETURN DEBUG",point,p.evaluate("""()=>({y:scrollY,top:document.querySelector('#caseScene').getBoundingClientRect().top,hidden:document.querySelector('.v33-shade').hidden,mode:document.querySelector('.v33-shade').dataset.mode,active:document.activeElement?.outerHTML.slice(0,200),height:document.documentElement.scrollHeight,viewport:innerHeight,scrollCalls:window.__qaScrollCalls})"""),flush=True)
        raise
    assert p.locator(".v33-shade").is_hidden()
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    tap(p,"#case001QuickNav [data-go=evidence]")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="inventory"
    expect(p.locator(".case-v18-middle .v33-shade")).to_be_visible()
    assert p.locator(".v33-shade").evaluate("e=>getComputedStyle(e).position")=="relative"
    assert p.locator(".v33-window").evaluate("e=>getComputedStyle(e).overflowY")=="visible"
    assert p.locator(".v33-tile .v33-clue-fact").first.is_visible()
    assert p.locator(".v33-tile [data-art-status=approved]").count()==2
    expect_art(p, ".v33-tile[data-id=key] img[data-art-status=approved]", "/evidence-cinematic/key.webp")
    dossier_contract(p,"001",2)
    snap(p,f"{engine}-{width}-001-evidence")
    tap(p,".v33-tile")
    assert p.locator(".v33-shade").get_attribute("data-mode")=="deduction"
    assert p.locator(".v33-tile[aria-pressed=true]").count()==1
    snap(p,f"{engine}-{width}-001-board")
    meta=saved(p,"birmingham_case_v20_findings_jack")
    tap(p,".v33-tile[data-id=key]")
    assert p.locator(".v33-tile[aria-pressed=true]").count()==2
    expect_art(p, ".v33-tile[data-id=key][aria-pressed=true] img[data-art-status=approved]", "/evidence-cinematic/key.webp")
    proof_contract(p,"001",2)
    snap(p,f"{engine}-{width}-001-selected")
    assert saved(p,"birmingham_case_v20_findings_jack")==meta
    tap(p,".case001-check-proof")
    assert p.locator(".v33-result-status").get_attribute("data-saved")=="true"
    result_contract(p,"confirmed",".v33-result-layer .detective-ui-conclusion")
    assert p.locator(".v33-result-layer").evaluate("e=>getComputedStyle(e).position")=="relative"
    assert p.locator("#case001QuickNav").is_visible()
    assert p.locator(".v33-findings-list [data-result=confirmed]").count()==1
    assert p.locator(".v33-findings-list [data-result=confirmed]").is_hidden()
    snap(p,f"{engine}-{width}-001-result")
    assert p.evaluate("JSON.parse(localStorage.getItem('birmingham_case_v20_findings_jack')).deductions.length")==1
    tap(p,".v33-result button")
    assert p.locator(".v33-shade").is_hidden()
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    tap(p,"#case001QuickNav [data-go=journal]")
    journal_contract(p)
    assert p.locator(".case001-dossier-extra article[data-result=confirmed]").count()==1
    assert p.locator(".detective-ui-journal-metric").nth(1).locator("strong").inner_text()=="1"
    assert saved(p,"birmingham_case_smol_heath_v1_jack")==raw
    print(engine,width,"PASS 001 real action, scene anchor, evidence, selection and saved bytes",flush=True)
    p.goto(origin+"/preview/case002-prototype/index.html",wait_until="load")
    tap(p,"#briefContinue");tap(p,"#begin")
    for target in ("P02","A01","A03","A05"): tap(p,f'button.choice[data-to="{target}"]')
    scene_at_top(p,"#storyPanel")
    reader_contract(p,"002")
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    assert p.locator("#sceneCast .detective-ui-participant").count()>0
    tap(p,"#sceneCast .detective-ui-participant-action")
    assert p.locator("#caseTools .person-entry").count()>0
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    tap(p,"#quickNav [data-go=scene]")
    tap(p,"#sceneFinds .detective-ui-discovery-link[data-evidence-id=old_excursion_ticket]")
    assert p.locator(".evidence-card .detective-evidence-media").count()==1
    assert p.locator(".evidence-card .detective-evidence-media").get_attribute("data-art-id")=="old_excursion_ticket"
    assert "Хейла" in p.locator(".evidence-card .evidence-custody").inner_text()
    assert p.locator('[data-art-id=freight_chalk]').count()==0
    expect_art(p, ".evidence-card img[data-art-status=approved]", "/002/old_excursion_ticket.webp")
    dossier_contract(p,"002",1)
    snap(p,f"{engine}-{width}-002-evidence")
    tap(p,".evidence-to-board")
    assert p.locator(".pair-item[aria-pressed=true]").count()==1
    proof_contract(p,"002",2)
    snap(p,f"{engine}-{width}-002-board")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    assert p.locator(".pair-check-proof").is_disabled()
    # Reach the bridge and canal through the normal story controls.
    def go_to_002(target):
        tap(p,"#quickNav [data-go=choices]")
        tap(p,f'button.choice[data-to="{target}"]')

    for target in ("A07","A08"):
        go_to_002(target)
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    tap(p,"#quickNav [data-go=deductions]")
    assert p.locator(".pair-item").count()>=2
    tap(p,".pair-item")
    tap(p,".pair-item[aria-pressed=false]")
    assert p.locator(".pair-item[aria-pressed=true]").count()==2
    expect_art(p, ".pair-item[aria-pressed=true] img[data-art-id=old_excursion_ticket]", "/002/old_excursion_ticket.webp")
    snap(p,f"{engine}-{width}-002-selected")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    tap(p,".pair-check-proof")
    assert p.locator(".pair-result").is_visible()
    result_contract(p,"unrelated",".pair-result.detective-ui-conclusion")
    assert p.locator(".pair-item[aria-pressed=true]").count()==2
    snap(p,f"{engine}-{width}-002-result")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    tap(p,"#quickNav [data-go=journal]")
    journal_contract(p)
    snap(p,f"{engine}-{width}-002-journal")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    for target in ("A10","B01","B05"):
        go_to_002(target)
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    tap(p,"#quickNav [data-go=evidence]")
    clue_002='.evidence-card[data-evidence-id=freight_chalk]'
    expect_art(p,clue_002+" img[data-art-status=approved]","/002/freight_chalk.webp")
    snap(p,f"{engine}-{width}-002-new-evidence")
    tap(p,clue_002+" .evidence-to-board")
    expect_art(p,'.pair-item[data-evidence-id=freight_chalk][aria-pressed=true] img',"/002/freight_chalk.webp")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    snap(p,f"{engine}-{width}-002-new-selected")
    # Two independent story branches provide the freight/guard proof.
    for target in ("B06","B07","B01","B02","B03","B04","B11","B13"):
        go_to_002(target)
    raw=saved(p,"birmingham_case002_draft_v3_jack")
    tap(p,"#quickNav [data-go=evidence]")
    tap(p,".evidence-card[data-evidence-id=freight_chalk] .evidence-to-board")
    tap(p,".pair-item[data-evidence-id=guard_payment]")
    tap(p,".pair-check-proof")
    result_contract(p,"confirmed",".pair-result.detective-ui-conclusion")
    assert saved(p,"birmingham_case002_draft_v3_jack")==raw
    snap(p,f"{engine}-{width}-002-confirmed")
    print(engine,width,"PASS 002 scene anchor, decoded evidence card, selected art and saved bytes",flush=True)
    p.goto(origin+"/preview/case003/index.html",wait_until="load")
    tap(p,"#briefContinue");tap(p,"#begin")
    assert p.locator("#sceneFinds").is_visible()
    reader_contract(p,"003")
    raw=saved(p,"birmingham_case003_draft_v1_jack")
    cast=p.locator("#sceneCast .detective-ui-participant-action")
    assert cast.count()>0
    person=cast.first.locator("..").locator("..").get_attribute("data-person")
    tap(p,"#sceneCast .detective-ui-participant-action")
    assert p.locator(f"#toolContent [data-person='{person}']").is_visible()
    assert p.evaluate("id=>document.activeElement?.dataset.person===id",person)
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    tap(p,"#quickNav [data-go=deductions]")
    assert p.locator("[data-claim=staged]").count()==0
    tap(p,"#quickNav [data-go=scene]")
    assert p.locator("#quickNav [data-go=evidence]").get_attribute("data-unread-count")=="1"
    tap(p,"#sceneFindLinks [data-evidence-id=receipt]")
    assert p.locator("#quickNav [data-go=evidence]").get_attribute("data-unread-count")=="0"
    assert p.locator('[data-art-id=sound]').count()==0
    expect_art(p, "[data-clue=receipt] img[data-art-status=approved]", "/003/receipt.webp")
    dossier_contract(p,"003",1)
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
    result_contract(p,"partial",".pair-result.detective-ui-conclusion")
    snap(p,f"{engine}-{width}-003-incomplete")
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    tap(p,"#toolContent > .reader-return")
    assert p.locator("[data-clue=glass]").is_visible()
    choose("neighbour");choose("continue")
    tap(p,"#quickNav [data-go=evidence]")
    expect_art(p,"[data-clue=sound] img[data-art-status=approved]","/003/sound.webp")
    snap(p,f"{engine}-{width}-003-new-evidence")
    tap(p,"[data-clue=glass] .evidence-to-board")
    tap(p,"[data-evidence=sound]")
    expect_art(p,"[data-evidence=sound][aria-pressed=true] img[data-art-status=approved]","/003/sound.webp")
    proof_contract(p,"003",2)
    snap(p,f"{engine}-{width}-003-selected")
    tap(p,"[data-prove=staged]")
    assert p.locator(".deduction-card.is-proven").count()==1
    result_contract(p,"confirmed",".deduction-card.is-proven")
    snap(p,f"{engine}-{width}-003-result")
    raw=saved(p,"birmingham_case003_draft_v1_jack")
    tap(p,"[data-claim-card=staged] .deduction-sources button")
    assert p.locator("[data-clue=glass]").is_visible()
    tap(p,"#toolContent > .reader-return")
    assert p.locator("[data-claim-card=staged].is-proven").is_visible()
    assert saved(p,"birmingham_case003_draft_v1_jack")==raw
    tap(p,"#quickNav [data-go=journal]")
    assert p.locator("[data-journal-entry]").count()==len(json.loads(raw)["state"]["history"])+1
    journal_contract(p)
    snap(p,f"{engine}-{width}-003-journal")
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
    proof_contract(p,"003",3)
    snap(p,f"{engine}-{width}-003-three-proof")
    tap(p,f'[data-prove="{action["id"]}"]')
    assert p.locator(f'[data-claim-card="{action["id"]}"].is-proven').is_visible()
    persisted=json.loads(saved(p,"birmingham_case003_draft_v1_jack"))
    assert persisted["state"]["history"][-1]==action
    assert not errors,errors
    print(engine,width,"PASS 003 persistent clue, no future claims, links, 2/3 source proofs and saved bytes",flush=True)
    context.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--system-chromium",action="store_true")
    parser.add_argument("--engine",choices=("chromium","webkit"))
    args=parser.parse_args()
    engines=[args.engine] if args.engine else ["chromium"] if args.system_chromium else ["chromium","webkit"]
    if args.system_chromium and "webkit" in engines:
        parser.error("--system-chromium requires Chromium")
    server=LocalServer(("127.0.0.1",0),partial(Quiet,directory=str(DIST)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            for engine in engines:
                options={"executable_path":"/usr/bin/chromium"} if args.system_chromium else {}
                browser=getattr(pw,engine).launch(**options)
                for width in (320,390):
                    run(browser,engine,f"http://127.0.0.1:{server.server_port}",width)
                browser.close()
    finally: server.shutdown()

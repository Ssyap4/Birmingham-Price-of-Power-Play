"""Touch acceptance against the packaged campaign, with exact V1 save fixtures."""
import argparse
from contextlib import suppress
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / "campaign-unified-dist"
OUT = ROOT / "work/case003-campaign"
SAVE = "birmingham_case003_draft_v1_"
CASE = "/preview/case003/index.html"
FIXTURES = json.loads(subprocess.check_output(
    ["node", str(ROOT / "tests/case003/visual-fixtures.cjs")], text=True
))


class DownloadServer(ThreadingHTTPServer):
    request_queue_size = 128


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def copyfile(self, source, outputfile):
        with suppress(BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            super().copyfile(source, outputfile)


def open_page(browser, width):
    context = browser.new_context(viewport={"width": width, "height": 844},
                                  is_mobile=True, has_touch=True, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(8500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response:
            errors.append(f"{response.status} {response.url}") if response.status >= 400 else None)
    page.route("https://**/*", lambda route: route.abort())
    return context, page, errors


def tap(page, selector):
    element = page.locator(selector).first
    element.evaluate("e => e.scrollIntoView({block:'center',behavior:'instant'})")
    element.tap()


def snapshot(page, prefix, name):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    page.wait_for_timeout(180)
    page.screenshot(path=str(OUT / f"{prefix}-{name}.png"), animations="disabled")


def scene_image(page, node):
    page.wait_for_function(
        """id => {
            const img = document.querySelector('#sceneArtworkImage');
            return img?.complete && img.naturalWidth === 720 && img.naturalHeight === 900 &&
                img.getAttribute('src').endsWith('case003-' + id.toLowerCase() + '.webp');
        }""", arg=node
    )
    page.locator("#sceneArtworkImage").evaluate("img => img.decode()")


def choose(page, action):
    tap(page, "#quickNav [data-go=choices]")
    tap(page, f'[data-action="{action}"]')


def protected_saves(page):
    return page.evaluate("""Object.entries(localStorage)
        .filter(([k])=>k.startsWith('birmingham_') && !k.startsWith('birmingham_case003_'))
        .sort()""")


def route(browser, origin, width, engine):
    context, page, errors = open_page(browser, width)
    prefix = f"{engine}-{width}"
    page.goto(origin + "/index.html", wait_until="domcontentloaded")
    tap(page, "#criminalEntry")
    assert page.locator(".cr-mission-list [data-mission]").count() == 10
    tap(page, "#homeBtn")
    tap(page, "#districtsCard")
    assert page.locator(".map-pin").count() == 5
    tap(page, ".map-pin[data-district=digbeth]")
    assert page.locator("#launchSecondCase").is_visible()
    assert page.locator("#launchThirdCase").is_hidden()
    tap(page, ".map-pin[data-district=jewellery]")
    assert page.locator("#launchSecondCase").is_hidden()
    assert page.locator(".district-locked").is_hidden()
    assert page.locator("#campaignDistrictState").get_attribute("data-active") == "0"
    snapshot(page, prefix, "map")
    before = protected_saves(page)
    tap(page, "#launchThirdCase")
    page.wait_for_url("**" + CASE + "?from=map")
    snapshot(page, prefix, "brief")
    tap(page, "#briefContinue")
    assert page.locator("#heroGallery .hero-card").count() == 5
    snapshot(page, prefix, "heroes")
    # WebKit may reject a play request from a gesture that also replaces
    # a screen. Exercise the dedicated consent gesture on the audio control.
    tap(page, "#bhMusic")
    assert page.locator("#bhMusic").get_attribute("aria-pressed") == "false"
    tap(page, "#bhMusic")
    page.wait_for_function("""() => {
        const audio = BirminghamAudio.getState();
        return audio.mode === 'detective' && audio.playing && audio.currentTime > .1;
    }""")
    assert page.evaluate("['spy-glass','moil'].includes(BirminghamAudio.getState().trackId)")
    assert page.evaluate("BirminghamAudio.getState().activeCount === 1")
    tap(page, "#bhMusic")
    assert page.evaluate("!BirminghamAudio.getState().playing")
    tap(page, "#begin")
    scene_image(page, "P01")
    assert page.locator("#pulseSafe").is_hidden()
    snapshot(page, prefix, "opening")
    tap(page, "#readScene")
    assert page.locator('#sceneCast .scene-participant-portrait[src$="clara.webp"]').count() == 1
    snapshot(page, prefix, "reader")
    y = page.evaluate("scrollY")
    tap(page, "#quickNav [data-go=evidence]")
    assert page.locator("[data-clue=receipt]").is_visible()
    page.locator("#quickNav [data-go=scene]").tap()
    assert abs(page.evaluate("scrollY") - y) < 3
    choose(page, "continue")
    scene_image(page, "A01")
    tap(page, "#noticeDismiss")
    snapshot(page, prefix, "scene")
    tap(page, "#quickNav [data-go=choices]")
    snapshot(page, prefix, "choices")
    choose(page, "glass")
    tap(page, "#quickNav [data-go=evidence]")
    assert page.locator("[data-clue=glass]").is_visible()
    snapshot(page, prefix, "evidence")
    choose(page, "continue")
    choose(page, "neighbour")
    choose(page, "continue")
    tap(page, "#quickNav [data-go=deductions]")
    tap(page, "[data-claim=staged]")
    tap(page, ".case003-hint summary")
    raw = page.evaluate("key => localStorage.getItem(key)", SAVE + "jack")
    tap(page, "[data-evidence=glass]")
    tap(page, "[data-prove=staged]")
    assert page.locator(".pair-result").is_visible()
    assert page.evaluate("key => localStorage.getItem(key)", SAVE + "jack") == raw
    snapshot(page, prefix, "deduction")
    tap(page, "[data-evidence=sound]")
    tap(page, "[data-prove=staged]")
    assert page.locator(".deduction-card.is-proven").count() == 1
    assert "1" in page.locator("#pulseProof").inner_text()
    tap(page, "#quickNav [data-go=witnesses]")
    assert "Клара Хейт" in page.locator("#toolContent").inner_text()
    tap(page, "#quickNav [data-go=journal]")
    assert "Обращение Клары" in page.locator("#toolContent").inner_text()
    saved = page.evaluate("key => localStorage.getItem(key)", SAVE + "jack")
    tap(page, "#case003MapReturn")
    page.wait_for_url("**/index.html#district-jewellery")
    assert page.locator(".map-pin[data-district=jewellery]").get_attribute("aria-pressed") == "true"
    page.wait_for_function("document.querySelector('#campaignDistrictState').dataset.active === '1'")
    tap(page, "#launchThirdCase")
    page.wait_for_url("**" + CASE + "?from=map")
    page.locator("#launch").wait_for()
    assert page.locator("#bhMusic").get_attribute("aria-pressed") == "false"
    tap(page, '#heroGallery [data-hero=finn]')
    assert page.locator("#resume").is_hidden()
    tap(page, '#heroGallery [data-hero=jack]')
    tap(page, "#resume")
    scene_image(page, "A01")
    assert page.evaluate("key => localStorage.getItem(key)", SAVE + "jack") == saved
    # Finish a complete run exclusively through real touch controls.
    current = json.loads(saved)["state"]
    assert current["node"] == "A01"
    fallback = next(case for case in FIXTURES if case["ending"] == "Z06")
    for action in fallback["slot"]["state"]["history"][1:]:
        assert action["type"] == "step"
        choose(page, action["id"])
    choose(page, fallback["action"])
    scene_image(page, "Z06")
    assert page.locator("#finalePanel").get_attribute("data-ending") == "Z06"
    assert page.locator("#caseUnlockToast").is_visible()
    tap(page, "#rewardOpen")
    assert page.locator("#caseUnlockToast").is_hidden()
    assert page.locator(".finale-new-reward").is_visible()
    snapshot(page, prefix, "finale")
    terminal = page.evaluate("key => localStorage.getItem(key)", SAVE + "jack")
    tap(page, "#case003SharedArchiveLink")
    page.wait_for_url("**/index.html#campaignAchievements")
    tap(page, "[data-jump-to=campaignThirdCaseAchievements]")
    assert page.locator("#campaignThirdCaseAchievements .campaign-reward-card.earned").count() == 1
    assert "1 / 100" in page.locator("#campaignAchievements .campaign-002-overview").inner_text()
    snapshot(page, prefix, "collection")
    tap(page, "#campaignAchievements [data-open-section=campaignHistory]")
    assert page.locator("#campaignThirdCaseHistory .campaign-attempt").count() == 1
    tap(page, "#profileBtn")
    card = page.locator(".player-overview-card").filter(has_text="Дело №003")
    assert card.locator("progress").get_attribute("value") == "1"
    assert card.locator(".player-overview-live").get_attribute("data-finished") == "1"
    card.scroll_into_view_if_needed()
    snapshot(page, prefix, "profile")
    tap(page, "#profile .campaign-profile-links [data-open-section=campaignAchievements]")
    tap(page, "[data-jump-to=campaignThirdCaseAchievements]")
    tap(page, "#campaignThirdCaseAchievements .campaign-003-link")
    page.wait_for_url("**" + CASE + "?hero=jack&report=1")
    assert page.locator("#finalePanel").get_attribute("data-ending") == "Z06"
    assert page.locator("#caseUnlockToast").is_hidden()
    assert page.evaluate("key => localStorage.getItem(key)", SAVE + "jack") == terminal
    assert protected_saves(page) == before
    assert not errors, errors
    context.close()
    print(prefix, "PASS map, real full route, deductions, archive, profile, resume and music", flush=True)


def full_routes(browser, origin, engine):
    alternate = [
        {"type": "step", "id": action} for action in
        ("continue summarize investigate owner carrier street service hero-HF01 watch continue "
         "return finish continue continue continue summary continue receipt cuff continue").split()
    ] + [{"type": "prove", "id": "killer", "evidence": ["watch", "cuff", "voss"]}] + [
        {"type": "step", "id": action} for action in "finish continue dealer leave secure secure".split()
    ] + [{"type": "prove", "id": "provenance", "evidence": ["parcel", "owner", "transfer"]}] + [
        {"type": "step", "id": action} for action in "finish continue restore".split()
    ]
    routes = [("Z02", "finn", alternate)]
    for case in FIXTURES:
        if case["ending"] in ("Z01", "Z07"):
            actions = case["slot"]["state"]["history"] + [{"type": "step", "id": case["action"]}]
            routes.append((case["ending"], case["hero"], actions))
    for ending, hero, actions in routes:
        context, page, errors = open_page(browser, 390)
        page.goto(origin + "/index.html", wait_until="domcontentloaded")
        tap(page, "#districtsCard")
        tap(page, ".map-pin[data-district=jewellery]")
        tap(page, "#launchThirdCase")
        tap(page, "#briefContinue")
        tap(page, f"#heroGallery [data-hero={hero}]")
        tap(page, "#begin")
        for action in actions:
            if action["type"] == "prove":
                tap(page, "#quickNav [data-go=deductions]")
                tap(page, f'[data-claim="{action["id"]}"]')
                for clue in action["evidence"]:
                    tap(page, f'[data-evidence="{clue}"]')
                tap(page, f'[data-prove="{action["id"]}"]')
            else:
                choose(page, action["id"])
                if action["id"] == "hero-HF01":
                    scene_image(page, "HF01")
                if action["id"] == "risk":
                    assert page.locator('[data-action="fatal"].is-danger').is_visible()
        scene_image(page, ending)
        assert page.locator("#finalePanel").get_attribute("data-ending") == ending
        state = page.evaluate("key => JSON.parse(localStorage.getItem(key)).state", SAVE + hero)
        assert state["ending"] == ending and state["history"] == actions
        assert page.locator("#pulseSafe").is_visible() == ("witnessProtected" in state["flags"])
        assert page.locator("#finalePanel .finale-metric").count() == 2
        assert page.locator("#finalePanel .case003-witness-status").count() == int("witnessProtected" in state["flags"])
        tap(page, "#rewardOpen")
        snapshot(page, engine + "-390-full", ending)
        tap(page, "#finalePanel button")
        assert page.locator("#resume").inner_text() == "ОТКРЫТЬ ОТЧЁТ"
        page.go_back(wait_until="domcontentloaded")
        assert page.locator('.map-pin[data-district="jewellery"]').get_attribute("aria-pressed") == "true"
        assert not errors, errors
        context.close()
        print(engine, "PASS full touch route", ending, len(actions), "operations", flush=True)


def recovery(browser, origin, engine):
    context, page, errors = open_page(browser, 390)
    page.route("**/case003-a01.webp", lambda route: route.abort())
    page.route("**/soundtrack/*.mp3", lambda route: route.abort())
    page.goto(origin + CASE, wait_until="domcontentloaded")
    tap(page, "#briefContinue")
    broken = "{broken"
    page.evaluate("([key,value]) => localStorage.setItem(key, value)", [SAVE + "jack", broken])
    page.reload(wait_until="domcontentloaded")
    assert page.locator("#resume").is_hidden()
    page.once("dialog", lambda dialog: dialog.dismiss())
    tap(page, "#begin")
    assert page.evaluate("key => localStorage.getItem(key)", SAVE + "jack") == broken
    page.once("dialog", lambda dialog: dialog.accept())
    tap(page, "#begin")
    assert page.evaluate("""([prefix,old]) => Object.entries(localStorage)
        .some(([key,value])=>key.startsWith(prefix+'_damaged_') && value===old)""", [SAVE + "jack", broken])
    choose(page, "continue")
    page.locator("#artRecovery").wait_for()
    assert "Чёрный напёрсток" in page.locator("#sceneText").inner_text()
    choose(page, "glass")
    scene_image(page, "A02")
    other = context.new_page()
    other.goto(origin + CASE + "?hero=jack", wait_until="domcontentloaded")
    tap(other, "#resume")
    choose(other, "continue")
    page.locator("#launchError").wait_for()
    assert "другой вкладке" in page.locator("#launchError").inner_text()
    assert not errors, errors
    context.close()
    print(engine, "PASS damaged save backup, stale tab, blocked art and audio", flush=True)


def endings(browser, origin, engine, width=430, sample=False):
    context, page, errors = open_page(browser, width)
    for case in (FIXTURES[:1] if sample else FIXTURES):
        hero, state = case["hero"], case["slot"]
        page.goto(origin + CASE + "?hero=" + hero, wait_until="domcontentloaded")
        page.evaluate("([key,value]) => localStorage.setItem(key, JSON.stringify(value))", [SAVE + hero, state])
        page.reload(wait_until="domcontentloaded")
        tap(page, "#resume")
        choose(page, case["action"])
        scene_image(page, case["ending"])
        assert page.locator("#finalePanel").get_attribute("data-ending") == case["ending"]
        protected = "witnessProtected" in state["state"]["flags"]
        assert page.locator("#pulseSafe").is_visible() == protected
        assert page.locator("#finalePanel .finale-metric").count() == 2
        assert page.locator("#finalePanel .case003-witness-status").count() == int(protected)
        assert page.locator("#caseUnlockToast").is_visible()
        assert page.locator("#finalePanel.detective-ui-finale").count()==1
        assert page.locator("#finaleArchive").get_attribute("data-status")=="verified"
        assert page.locator("#finaleArchive .finale-archive-check[data-verified=true]").count()==2
        assert page.locator(".detective-ui-finale-action").count()==4
        tap(page, "#rewardOpen")
        snapshot(page, engine + "-"+str(width), case["ending"])
        terminal = page.evaluate("key => JSON.parse(localStorage.getItem(key))", SAVE + hero)
        assert terminal["records"][-1]["reward"] == f'003:{hero}:{case["ending"]}'
        state = {**state, "attempt": state["attempt"] + "-repeat", "records": terminal["records"]}
        page.evaluate("([key,value]) => localStorage.setItem(key, JSON.stringify(value))", [SAVE + hero, state])
        page.reload(wait_until="domcontentloaded")
        tap(page, "#resume")
        choose(page, case["action"])
        assert page.locator("#caseUnlockToast").is_hidden()
        assert page.locator(".finale-new-reward").count() == 0
        terminal = page.evaluate("key => JSON.parse(localStorage.getItem(key))", SAVE + hero)
        assert len(terminal["records"]) == 2
        assert terminal["records"][0]["reward"] == terminal["records"][1]["reward"]
        assert page.locator("#finaleArchive").get_attribute("data-status")=="verified"
        raw=page.evaluate("key=>localStorage.getItem(key)",SAVE+hero)
        tap(page,".finale-actions button.secondary")
        assert page.locator(".detective-ui-journal-heading").is_visible()
        assert page.locator("#toolsReturn").inner_text()=="↑ К ИТОГОВОМУ ОТЧЁТУ"
        tap(page,"#toolsReturn")
        assert page.evaluate("document.activeElement.id")== "choicesPanel"
        assert page.evaluate("key=>localStorage.getItem(key)",SAVE+hero)==raw
        # The same exact finished record must be confirmed again after a reload.
        page.reload(wait_until="domcontentloaded");tap(page,"#resume")
        assert page.locator("#finaleArchive").get_attribute("data-status")=="verified"
        assert page.locator(".finale-new-reward").count()==0
        # Cross-tab archive damage is visible and must not rewrite bytes.
        page.evaluate("""k=>{localStorage.setItem(k,'{broken');window.dispatchEvent(new StorageEvent('storage',{key:k}));}""",SAVE+hero)
        assert page.locator("#finaleArchive").get_attribute("data-status")=="damaged"
        assert page.locator("#finaleArchive .finale-archive-check[data-verified=false]").count()==2
        assert page.evaluate("key=>localStorage.getItem(key)",SAVE+hero)=="{broken"
        page.evaluate("([key,value])=>localStorage.setItem(key,value)",[SAVE+hero,raw])
    assert not errors, errors
    context.close()
    print(engine,width,"PASS",1 if sample else 7,"final actions on replay-validated scenarios and duplicate checks",flush=True)


def offline(browser, engine):
    context, page, errors = open_page(browser, 390)
    page.goto((DIST / "index.html").as_uri(), wait_until="load")
    tap(page, "#districtsCard")
    tap(page, ".map-pin[data-district=jewellery]")
    tap(page, "#launchThirdCase")
    tap(page, "#briefContinue")
    tap(page, "#begin")
    choose(page, "continue")
    scene_image(page, "A01")
    page.reload(wait_until="load")
    tap(page, "#resume")
    scene_image(page, "A01")
    assert not errors, errors
    context.close()
    print(engine, "PASS file:// map, Case 003 scene and resume", flush=True)


def run():
    parser = argparse.ArgumentParser()
    parser.add_argument("--system-chromium", action="store_true")
    parser.add_argument("--http-only", action="store_true")
    parser.add_argument("--finales-only", action="store_true")
    parser.add_argument("--finale-sample", action="store_true")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    server = DownloadServer(("127.0.0.1", 0), partial(Quiet, directory=str(DIST)))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            for name in (["chromium"] if args.system_chromium else ["chromium", "webkit"]):
                opts = {"executable_path": "/usr/bin/chromium"} if args.system_chromium else {}
                browser = getattr(playwright, name).launch(**opts)
                origin = f"http://127.0.0.1:{server.server_port}"
                if args.finales_only or args.finale_sample:
                    for width in (320,390):endings(browser,origin,name,width,args.finale_sample)
                    browser.close()
                    continue
                for width in (320, 360, 390):
                    route(browser, origin, width, name)
                endings(browser, origin, name)
                full_routes(browser, origin, name)
                recovery(browser, origin, name)
                if not args.http_only:
                    offline(browser, name)
                browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    run()

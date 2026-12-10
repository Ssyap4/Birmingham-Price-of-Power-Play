#!/usr/bin/env python3
"""Real unified release acceptance: packaged static files, phone Chromium + WebKit.
Walk main menu -> Digbeth -> Case 002 -> map -> Small Heath -> Case 001 ->
map -> resume Case 002, all with one browser origin and durable save keys.
"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import contextlib
import json

ROOT=Path(__file__).resolve().parents[2]/"campaign-unified-dist"
SHOTS=Path(__file__).resolve().parents[2]/"campaign-unified-qa-screens"

class Silent(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def run():
    assert (ROOT/"index.html").is_file(), "Build campaign-unified-dist first"
    SHOTS.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Silent,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            for name in ("chromium","webkit"):
                browser=getattr(p,name).launch(headless=True)
                try:
                    context=browser.new_context(
                        viewport={"width":390,"height":844},
                        device_scale_factor=3,is_mobile=True,has_touch=True)
                    page=context.new_page()
                    errors=[]
                    page.on("pageerror",lambda e:errors.append(str(e)))
                    page.route("https://telegram.org/js/telegram-web-app.js",
                               lambda route:route.abort())
                    origin=f"http://127.0.0.1:{server.server_port}"
                    response=page.goto(origin+"/index.html",wait_until="domcontentloaded")
                    assert response.status==200
                    assert page.locator("#home").is_visible()
                    assert page.locator("#districtsCard").is_visible()
                    page.evaluate("""() => {
                        localStorage.setItem('birmingham_campaign_unique_rewards_v1',
                         JSON.stringify({'001:jack:endingTruth':1700000000000}));
                        localStorage.setItem('birmingham_campaign_records_v1',
                         JSON.stringify([{
                           key:'001:jack:1699999999000:endingTruth',
                           caseId:'001',caseTitle:'Долг, который не прощают',
                           heroId:'jack',started:1699999999000,
                           finished:1700000000000,ending:'endingTruth',
                           items:[],deductions:[],visited:[],health:100
                         }]));
                    }""")
                    old_rewards=page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_unique_rewards_v1')""")
                    old_records=page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_records_v1')""")
                    page.locator("#districtsCard").click()
                    assert page.locator("#districts").is_visible()
                    assert page.locator(".map-pin").count()==5
                    assert page.locator(".district-case-label").inner_text()==(
                        "ДЕЛО №001 · ДОСТУПНО")
                    assert page.locator("#launchFirstCase").is_visible()
                    assert page.locator("#launchSecondCase").is_hidden()
                    for locked_district in ("aston","centre","jewellery"):
                        page.locator(f'.map-pin[data-district="{locked_district}"]').click()
                        assert page.locator(".district-case-label").inner_text()==(
                            "ИЗ АРХИВА БУДУЩИХ ДЕЛ")
                        assert page.locator(".district-locked").is_visible()
                        assert page.locator("#launchSecondCase").is_hidden()
                        assert page.locator("#launchFirstCase").is_hidden()
                    page.locator('.map-pin[data-district="digbeth"]').click()
                    assert page.locator(".district-case-label").inner_text()==(
                        "ДЕЛО №002 · ДОСТУПНО")
                    # Leaving and reopening the district map used to preserve
                    # an obsolete Digbeth label while resetting to Small Heath.
                    page.locator("#districtBack").click()
                    assert page.locator("#home").is_visible()
                    # Re-entry must not move an illustrated button under Safari.
                    assert page.locator("#districtsCard").evaluate(
                        "el => getComputedStyle(el).animationName")==(
                            "bh-menu-entry-opacity")
                    assert page.locator("#districtsCard").evaluate(
                        "el => getComputedStyle(el).transform")=="none"
                    page.locator("#districtsCard").click()
                    assert page.locator('.map-pin[data-district="small-heath"]').get_attribute(
                        "aria-pressed")=="true"
                    assert page.locator(".district-case-label").inner_text()==(
                        "ДЕЛО №001 · ДОСТУПНО")
                    assert page.locator("#launchSecondCase").is_hidden()
                    assert page.locator("#launchFirstCase").is_visible()
                    page.locator('.map-pin[data-district="digbeth"]').click()
                    assert page.locator("#launchSecondCase").is_visible()
                    assert page.locator("#launchFirstCase").is_hidden()
                    assert page.locator("#districtCase").inner_text()==(
                        "Последний поезд из Бирмингема")
                    assert "Пропавший груз" in page.locator(
                        ".campaign-case002-future").inner_text()
                    page.screenshot(path=str(SHOTS/f"{name}-digbeth.png"))
                    page.locator("#launchSecondCase").click()
                    page.wait_for_url("**/preview/case002-prototype/index.html?from=map")
                    assert page.url.startswith(origin+"/")
                    assert page.locator("#case002MapReturnBar").is_visible()
                    # The connected-case navigation must not consume two rows
                    # above the briefing on small iPhones (320px and 390px).
                    for width in (320,390):
                        page.set_viewport_size({"width":width,"height":790})
                        nav=page.locator("#case002MapReturnBar")
                        left=page.locator("#case002MapReturn")
                        right=page.locator("#case002SharedArchiveLink")
                        l=left.bounding_box();r=right.bounding_box()
                        assert l and r
                        assert abs(l["y"]-r["y"])<=1, (
                            name+" connected nav wrapped at "+str(width))
                        assert min(l["height"],r["height"])>=44
                        assert nav.bounding_box()["height"]<78, (
                            name+" connected navigation hides briefing")
                        assert left.get_attribute("aria-label")=="К карте Бирмингема"
                        assert "двух дел" in right.get_attribute("aria-label")
                        assert not page.evaluate(
                            "() => document.documentElement.scrollWidth > window.innerWidth+1")
                    page.set_viewport_size({"width":390,"height":844})
                    assert page.locator("#caseBriefing").is_visible()
                    assert page.locator(".briefing-visual img").evaluate(
                        "img => img.complete && img.naturalWidth===720 && img.naturalHeight===900")
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_records_v1')""")==old_records
                    page.screenshot(path=str(SHOTS/f"{name}-case002-briefing.png"))
                    page.locator("#briefContinue").click()
                    assert page.locator("#launch").is_visible()
                    assert page.locator("#heroGallery .hero-card").count()==5
                    assert page.locator("#priorDetails").is_visible(), (
                        "Case 002 must see the actual saved Case 001 canon on same origin")
                    assert page.locator("#prior option").count()>=2
                    page.locator("#begin").click()
                    assert page.locator("#game").is_visible()
                    assert page.locator("#sceneId").inner_text().startswith("P01")
                    assert page.locator("#case002MapReturnBar").is_visible()
                    page.locator('button.choice[data-to="P02"]').first.click()
                    assert page.locator("#sceneId").inner_text().startswith("P02")
                    case2=page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")
                    assert case2 and json.loads(case2)["node"]=="P02"
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_unique_rewards_v1')""")==old_rewards
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_records_v1')""")==old_records
                    # New cross-case navigation: Case 002 -> shared achievements
                    # -> Digbeth map -> resume exact same scene and save.
                    assert page.locator("#case002SharedArchiveLink").is_visible()
                    page.locator("#case002SharedArchiveLink").click()
                    page.wait_for_url("**/index.html#campaignAchievements")
                    assert page.locator("#campaignAchievements").is_visible()
                    assert page.locator("#campaignSecondCaseAchievements").is_visible()
                    assert page.locator(
                        "#campaignAchievements .campaign-002-to-digbeth").count()==0
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")==case2
                    page.locator("#homeBtn").click()
                    page.locator("#home").wait_for(state="visible")
                    page.locator("#districtsCard").click()
                    page.locator('.map-pin[data-district="digbeth"]').click()
                    # Same-document hashchange follows URL update in the event
                    # loop, so is_visible() can race the router by one tick.
                    page.wait_for_function("""() => {
                        const d=document.getElementById('districts');
                        const b=document.getElementById('launchSecondCase');
                        return d && !d.hidden && b && !b.hidden &&
                          document.querySelector('.map-pin.selected')?.dataset.district === 'digbeth';
                    }""",timeout=5000)
                    assert page.locator("#districts").is_visible()
                    assert page.locator("#launchSecondCase").is_visible()
                    page.locator("#launchSecondCase").click()
                    page.wait_for_url("**/preview/case002-prototype/index.html?from=map")
                    assert page.locator("#caseBriefing").is_hidden()
                    assert page.locator("#resume").is_visible()
                    page.locator("#resume").click()
                    assert page.locator("#sceneId").inner_text().startswith("P02")
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")==case2
                    page.locator("#case002MapReturn").click()
                    page.wait_for_url("**/index.html#district-digbeth")
                    assert page.locator("#districts").is_visible()
                    assert page.locator('.map-pin[data-district="digbeth"]').get_attribute(
                        "aria-pressed")=="true"
                    assert page.locator("#launchSecondCase").is_visible()
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")==case2
                    page.locator('.map-pin[data-district="small-heath"]').click()
                    assert page.locator(".district-case-label").inner_text()==(
                        "ДЕЛО №001 · ДОСТУПНО")
                    assert page.locator("#launchFirstCase").is_visible()
                    assert page.locator("#launchSecondCase").is_hidden()
                    page.locator("#launchFirstCase").click()
                    assert page.locator("#heroSelection").is_visible()
                    # Case 001 now has the same first-screen logic as 002:
                    # spoiler-safe premise precedes protagonist selection.
                    premise=page.locator(
                        "#heroSelection .case001-unified-premise")
                    assert premise.is_visible()
                    assert "Артур Прайс" in premise.inner_text()
                    assert premise.bounding_box()["y"] < page.locator(
                        "#heroSelection .hero-cards").bounding_box()["y"]
                    # Restrict to the heading: the detailed hero biography
                    # also contains a .hero-eyebrow.
                    assert page.locator(
                        "#heroSelection .hero-top .hero-eyebrow").inner_text()==(
                            "БЛИЖНИЙ КРУГ · ВЫБОР ГЕРОЯ")
                    # The original dossier is long: its primary start button
                    # must stay reachable in the same mobile viewport.
                    start=page.locator("#heroSelection .hero-begin").bounding_box()
                    assert start["y"]>=0 and start["y"]+start["height"]<=844, (
                        name+" Case001 hero start fell below phone viewport")
                    page.locator("#heroSelection .hero-begin").click()
                    assert page.locator("#case001Briefing").is_visible()
                    assert "закрытие страницы не сбрасывает попытку" in (
                        page.locator("#case001Briefing").inner_text())
                    assert "Спасение, доказательства, сделка" not in (
                        page.locator("#case001Briefing").inner_text())
                    page.keyboard.press("Escape")
                    assert page.locator("#case001Briefing").is_hidden()
                    assert page.locator("#heroSelection").is_visible()
                    assert page.locator("#caseGame").is_hidden()
                    page.locator("#heroSelection .hero-begin").focus()
                    page.keyboard.press("Tab")
                    assert page.evaluate("""() => document.activeElement
                        .classList.contains('hero-close')"""), (
                        name+" Case 001 hero selection leaks Tab focus")
                    page.keyboard.press("Shift+Tab")
                    assert page.evaluate("""() => document.activeElement
                        .classList.contains('hero-begin')""")
                    page.locator("#heroSelection .hero-begin").click()
                    assert page.locator("#case001Briefing").is_visible()
                    page.locator("#case001Briefing .briefing-start").click()
                    assert page.locator("#caseGame").is_visible()
                    # The complete Case 001 UI must read as one campaign:
                    # scene pulse, a concise optional goals ledger and
                    # the genuine original investigation board.
                    pulse=page.locator("#case001CampaignPulse")
                    assert pulse.is_visible()
                    assert pulse.locator(".case001-pulse-metrics>div").count()==3
                    assert pulse.locator("#case001PulseClues").inner_text()=="0"
                    assert pulse.locator("#case001PulseLinks").inner_text()=="0"
                    assert "HP" in pulse.locator("#case001PulseHealth").inner_text()
                    drawer=page.locator("#case001GoalDrawer")
                    assert drawer.is_visible()
                    assert drawer.evaluate("el => !el.open")
                    drawer.locator("summary").click()
                    assert drawer.evaluate("el => el.open")
                    assert drawer.locator("#v19Goals li").count()==3
                    drawer.locator("summary").click()
                    assert drawer.evaluate("el => !el.open")
                    # Health calculations stay owned by Case 001; visual
                    # status remains legible on a portrait phone.
                    health=page.locator("#caseHealthStatus")
                    assert health.is_visible()
                    assert health.locator(".case-health-track").bounding_box()["height"]>=8
                    assert health.locator(".case-health-head").evaluate(
                        "el => parseFloat(getComputedStyle(el).fontSize)")>=11
                    assert health.evaluate(
                        "el => getComputedStyle(el).borderRadius")!="0px"
                    assert health.evaluate(
                        "el => el.nextElementSibling?.classList.contains('case-section-label')") , (
                            name+" health must precede the decisions heading")
                    # Original 001 artwork must keep its native aspect ratio.
                    for scene_width in (320,390):
                        page.set_viewport_size({"width":scene_width,"height":790})
                        photo=page.locator("#caseArt .case001-portrait-image")
                        photo.wait_for(state="visible")
                        dim=photo.evaluate("""el => ({
                            nw:el.naturalWidth,nh:el.naturalHeight,
                            w:el.getBoundingClientRect().width,
                            h:el.getBoundingClientRect().height
                        })""")
                        assert dim["nw"]>0 and dim["nh"]>0
                        assert abs(dim["w"]/dim["h"]-dim["nw"]/dim["nh"])<.025
                        assert page.locator("#caseScene").bounding_box()["height"]>=320
                        assert page.locator("#caseScene .case001-read-scene").is_visible()
                        # Unified iPhone thumb navigation, fixed to the real
                        # viewport rather than the animated case screen.
                        nav=page.locator("#case001QuickNav")
                        assert nav.is_visible()
                        assert nav.locator("button").count()==4
                        assert nav.evaluate(
                            "el => getComputedStyle(el).position")=="fixed"
                        nav_rect=nav.bounding_box()
                        assert 0<=nav_rect["y"] and nav_rect["y"]+nav_rect["height"]<=791
                        assert page.locator(
                            "#caseGame .case001-inline-evidence").evaluate(
                                "el => !el.open"),name+" inline clues must be folded"
                        # The chosen hero and title must precede the scene art,
                        # exactly as in Case 002. Approved wide art stays intact.
                        title_box=page.locator(
                            "#caseScene .case-scene-inner").bounding_box()
                        art_box=page.locator("#caseArt").bounding_box()
                        assert art_box["height"]<=max(205,scene_width*.62+8), (
                            name+" wide art still has excessive letterboxing")
                        read_box=page.locator(
                            "#caseScene .case001-read-scene").bounding_box()
                        assert title_box["y"]<art_box["y"],name+" title below artwork"
                        assert read_box["y"]<art_box["y"],name+" read button below artwork"
                        assert page.locator(
                            "#caseScene .case001-hero-name").inner_text()==(
                                "Джек Харпер")
                        assert page.locator(
                            "#caseScene .case001-scene-hero img").evaluate(
                                "el => el.complete && el.naturalWidth>0")
                        assert page.locator(".case001-art-caption").is_visible()
                        assert page.locator(
                            ".case001-art-caption").inner_text().find(
                                page.locator("#casePlace").inner_text())>=0
                        # Unified Case 001 reader must match Case 002's
                        # legible mobile dialogue, prose and numbered decisions.
                        choices=page.locator("#caseChoices > .case-choice")
                        assert choices.count()>=1
                        choice=choices.first
                        assert choice.evaluate(
                            "el => getComputedStyle(el).display")=="grid"
                        assert choice.evaluate(
                            "el => parseFloat(getComputedStyle(el).fontSize)")>=15
                        assert "counter(case001-decision" in choice.evaluate(
                            "el => getComputedStyle(el,'::before').content")
                        assert choice.bounding_box()["height"]>=48
                        # Touch players must see the actual missing evidence,
                        # not a mouse-only tooltip on a disabled decision.
                        page.evaluate("""() => {
                            const b=document.createElement('button');
                            b.type='button';b.className='case-choice';
                            b.disabled=true;
                            b.title='Нужна улика: Старый ключ';
                            b.textContent='Открыть дверь · нужна улика';
                            b.dataset.uiProbe='lock';
                            document.querySelector('#caseChoices').append(b);
                        }""")
                        page.wait_for_function("""() =>
                            document.querySelector('[data-ui-probe="lock"]')
                              ?.dataset.case001GateHint==='Нужна улика: Старый ключ'
                        """)
                        locked=page.locator('[data-ui-probe="lock"]')
                        assert "Нужна улика: Старый ключ" in locked.evaluate(
                            "el => getComputedStyle(el,'::after').content")
                        assert locked.inner_text()=="Открыть дверь"
                        locked.evaluate("el => el.remove()")
                        assert page.locator("#caseText").evaluate(
                            "el => parseFloat(getComputedStyle(el).fontSize)")>=16
                        assert page.locator(".case-paper").evaluate(
                            "el => getComputedStyle(el).borderRadius")!="0px"
                        dialogue=page.locator("#caseGame .case-dialogue")
                        if dialogue.is_visible():
                            assert dialogue.evaluate(
                                "el => getComputedStyle(el).display")=="grid"
                            assert page.locator("#caseSpeaker").inner_text()
                        assert not page.evaluate(
                            "() => document.documentElement.scrollWidth > window.innerWidth+1")
                    page.set_viewport_size({"width":390,"height":844})
                    case1=page.evaluate("""() => localStorage.getItem(
                        'birmingham_case_smol_heath_v1_jack')""")
                    assert case1, "The original Case 001 must create its own save"
                    nav=page.locator("#case001QuickNav")
                    assert page.locator(
                        "#caseGame .v34-open-inventory").is_hidden(), (
                            name+" redundant sidebar inventory on phone")
                    # A new clue remains flagged on the fixed toolbar until
                    # the player opens the real inventory.
                    page.evaluate("""() => {
                        document.querySelector('#caseJournalCount').textContent='1';
                    }""")
                    page.wait_for_function("""() =>
                        document.querySelector(
                          '#case001QuickNav [data-go="evidence"]')
                          ?.dataset.unread==='true'
                    """)
                    assert "НОВАЯ" in nav.locator(
                        '[data-go="evidence"]').evaluate(
                            "el => getComputedStyle(el,'::after').content")
                    page.evaluate("""() => {
                        document.querySelector('#caseJournalCount').textContent='0';
                    }""")
                    # Validate real reading jumps and both existing tools.
                    nav.locator('[data-go="choices"]').click()
                    page.wait_for_function("""() =>
                        document.querySelector('#case001QuickNav [aria-current]')
                          ?.dataset.go==='choices' &&
                        document.querySelector('#caseChoices')
                          ?.getBoundingClientRect().top<210
                    """)
                    nav.locator('[data-go="scene"]').click()
                    page.wait_for_function("""() =>
                        document.querySelector('#case001QuickNav [aria-current]')
                          ?.dataset.go==='scene' &&
                        document.querySelector('#caseScene')
                          ?.getBoundingClientRect().top<210
                    """)
                    nav.locator('[data-go="evidence"]').click()
                    quick_shade=page.locator("#caseGame .v33-shade")
                    assert quick_shade.is_visible()
                    assert quick_shade.get_attribute("data-mode")=="inventory"
                    assert nav.locator(
                        '[data-go="evidence"]').get_attribute(
                            "data-unread")=="false"
                    assert nav.is_visible()
                    assert quick_shade.get_attribute("data-inline")=="true"
                    page.locator(".v33-close").click()
                    assert nav.is_visible()
                    nav.locator('[data-go="deduction"]').click()
                    assert quick_shade.is_visible()
                    assert quick_shade.get_attribute("data-mode")=="deduction"
                    page.locator(".v33-close").click()
                    assert nav.is_visible()
                    # A genuine deduction must refresh premium gates and
                    # visibly announce newly opened decisions on a phone.
                    old_findings=page.evaluate("""() => localStorage.getItem(
                        'birmingham_case_v20_findings_jack')""")
                    page.evaluate("""() => {
                        const key='birmingham_case_smol_heath_v1_jack';
                        const s=JSON.parse(localStorage.getItem(key));
                        s.node='expose';
                        s.items=['receipt','ledger','testimony'];
                        localStorage.setItem(key,JSON.stringify(s));
                        localStorage.setItem('birmingham_case_v20_findings_jack',
                          JSON.stringify({started:s.started,
                            deductions:[],reactions:[]}));
                        window.BirminghamCase.resume();
                    }""")
                    assert page.locator("#caseChoices > .case-choice:disabled").count()==2
                    nav.locator('[data-go="deduction"]').click()
                    page.locator('.v33-board .v33-tile[data-id="receipt"]').click()
                    page.locator('.v33-board .v33-tile[data-id="ledger"]').click()
                    if page.locator(".case001-check-proof").is_visible():
                        page.locator(".case001-check-proof").click()
                    assert page.locator(".v33-result-layer").is_visible()
                    page.locator(".v33-result button").click()
                    page.wait_for_function("""() =>
                        document.querySelector('#case001QuickNav [data-go="choices"]')
                          ?.dataset.newDecision==='true' &&
                        document.querySelector('#case001DecisionFeedback')
                          ?.textContent.includes('Открыто решений: 2')
                    """)
                    assert page.locator("#caseChoices > .case-choice:disabled").count()==0
                    nav.locator('[data-go="deduction"]').click()
                    page.locator('.v33-solved-board .v33-tile[data-id="receipt"]').click()
                    page.locator('.v33-solved-board .v33-tile[data-id="ledger"]').click()
                    if page.locator(".case001-check-proof").is_visible():
                        page.locator(".case001-check-proof").click()
                    assert page.locator(".v33-result-layer").is_visible()
                    page.keyboard.press("Escape")
                    assert page.locator(".v33-result-layer").count()==0
                    assert quick_shade.is_visible()
                    assert page.locator(".v33-solved-board .v33-tile").count()==2
                    assert "Установлено связей: 1" in page.locator(
                        ".v33-stats").inner_text()
                    page.keyboard.press("Escape")
                    assert quick_shade.is_hidden()
                    assert nav.is_visible()
                    nav.locator('[data-go="deduction"]').click()
                    page.locator('.v33-solved-board .v33-tile[data-id="receipt"]').click()
                    page.locator('.v33-solved-board .v33-tile[data-id="ledger"]').click()
                    if page.locator(".case001-check-proof").is_visible():
                        page.locator(".case001-check-proof").click()
                    assert page.locator(".v33-result-layer").is_visible()
                    quick_shade.evaluate("""el => el.dispatchEvent(
                        new MouseEvent('click',{bubbles:true}))""")
                    assert quick_shade.is_hidden()
                    assert page.locator(".v33-result-layer").count()==0
                    nav.locator('[data-go="deduction"]').click()
                    assert page.locator(".v33-result-layer").count()==0
                    page.locator(".v33-close").click()
                    nav.locator('[data-go="choices"]').click()
                    assert nav.locator('[data-go="choices"]').get_attribute(
                        "data-new-decision")=="false"
                    assert page.locator("#case001DecisionFeedback").is_visible()
                    assert page.locator("#case001DecisionFeedback").evaluate(
                        "el => el.nextElementSibling?.id")=="caseChoices", (
                            name+" feedback must appear immediately above the decisions")
                    assert page.evaluate("""() => {
                        return JSON.parse(localStorage.getItem(
                            'birmingham_case_v20_findings_jack'))
                              .deductions.includes('Деньги и двойной учёт');
                    }""")
                    # A scene change clears the old decision hint naturally.
                    page.evaluate("""() => {
                        const key='birmingham_case_smol_heath_v1_jack';
                        const s=JSON.parse(localStorage.getItem(key));
                        s.node='intro';
                        localStorage.setItem(key,JSON.stringify(s));
                        window.BirminghamCase.resume();
                    }""")
                    assert page.locator("#case001DecisionFeedback").is_hidden()
                    # Keep the Case 001 inventory in the physical phone
                    # viewport. A finished screen-entry transform used to turn
                    # this fixed overlay into a multi-thousand-pixel panel.
                    page.evaluate("""() => {
                        const key='birmingham_case_smol_heath_v1_jack';
                        const state=JSON.parse(localStorage.getItem(key));
                        state.items=['key','envelope','receipt','ledger','invoice','route'];
                        localStorage.setItem(key,JSON.stringify(state));
                        localStorage.setItem('birmingham_case_v20_findings_jack',
                          JSON.stringify({started:state.started,
                            deductions:['След склада D-17'],reactions:[]}));
                    }""")
                    for board_width in (320,390):
                        page.set_viewport_size({"width":board_width,"height":790})
                        nav.locator('[data-go="evidence"]').click()
                        shade=page.locator("#caseGame .v33-shade")
                        assert shade.is_visible()
                        board=page.locator("#caseGame .v33-window")
                        assert shade.get_attribute("data-inline")=="true"
                        assert shade.evaluate("el=>getComputedStyle(el).position")=="relative"
                        assert board.evaluate("el=>getComputedStyle(el).overflowY")=="visible"
                        assert nav.is_visible()
                        assert board.evaluate("el=>el.getBoundingClientRect().width <= innerWidth+1")
                        solved=page.locator(".v33-solved-board")
                        assert solved.evaluate(
                            "el => getComputedStyle(el).display")=="grid"
                        assert solved.locator(".v33-tile").count()==2
                        assert page.locator(".v33-board .v33-tile").count()==4
                        page.locator('.v33-board .v33-tile[data-id="receipt"]').click()
                        assert page.locator(".v33-tile[data-id=receipt]").get_attribute("aria-pressed")=="true"
                        assert page.locator(".case001-connection-slots .is-filled").count()==1
                        page.locator('.v33-board .v33-tile[data-id="receipt"]').click()
                        assert page.locator(".case001-connection-slots .is-filled").count()==0
                        assert page.locator("#caseGame").evaluate(
                            "el => getComputedStyle(el).animationName")=="none"
                        board.evaluate("el => el.lastElementChild.scrollIntoView({block:'end',behavior:'instant'})")
                        assert nav.is_visible()
                        close=page.locator(".v33-close")
                        close.scroll_into_view_if_needed()
                        assert close.is_visible()
                        close.click()
                        assert shade.is_hidden()
                        assert not page.evaluate(
                            "() => document.documentElement.scrollWidth > window.innerWidth+1")
                    page.evaluate("""(data) => {
                        localStorage.setItem('birmingham_case_smol_heath_v1_jack',
                            data[0]);
                        if(data[1]===null)
                          localStorage.removeItem('birmingham_case_v20_findings_jack');
                        else localStorage.setItem('birmingham_case_v20_findings_jack',
                            data[1]);
                    }""",[case1,old_findings])
                    page.set_viewport_size({"width":390,"height":844})
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case_smol_heath_v1_jack')""")==case1
                    # Presentation-only probes; remove them without
                    # triggering rewards or changing persistent data.
                    toast_layout=page.evaluate("""() => {
                        const tray=document.querySelector('.campaign-unlock-tray');
                        let root=document.getElementById('caseHealthToasts');
                        const created=!root;
                        if(created){
                            root=document.createElement('div');
                            root.id='caseHealthToasts';
                            document.body.append(root);
                        }
                        const event=document.createElement('div');
                        event.className='case-health-toast wound';
                        event.innerHTML='<strong>CHECK</strong><p>CHECK</p>';
                        root.append(event);
                        const award=document.createElement('div');
                        award.className='campaign-unlock-popup';
                        award.textContent='CHECK';
                        tray.append(award);
                        const a=tray.getBoundingClientRect();
                        const b=root.getBoundingClientRect();
                        const result={
                            awardTop:a.top,eventTop:b.top,
                            eventHeight:b.height,
                            pointerEvents:getComputedStyle(root).pointerEvents,
                            width:document.documentElement.scrollWidth-window.innerWidth
                        };
                        award.remove();event.remove();
                        if(created)root.remove();
                        return result;
                    }""")
                    assert 0<=toast_layout["awardTop"]<80
                    assert 0<toast_layout["eventTop"]<844
                    assert toast_layout["pointerEvents"]=="none"
                    assert toast_layout["width"]<=1
                    page.screenshot(path=str(SHOTS/f"{name}-case001.png"))
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")==case2
                    page.locator("#caseBack").click()
                    assert page.locator("#districts").is_visible()
                    assert page.locator("#case001QuickNav").is_hidden()
                    page.locator('.map-pin[data-district="digbeth"]').click()
                    page.locator("#launchSecondCase").click()
                    page.wait_for_url("**/preview/case002-prototype/index.html?from=map")
                    assert page.locator("#launch").is_visible()
                    assert page.locator("#caseBriefing").is_hidden()
                    assert page.locator("#resume").is_visible()
                    page.locator("#resume").click()
                    assert page.locator("#sceneId").inner_text().startswith("P02")
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case002_draft_v3_jack')""")==case2
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_case_smol_heath_v1_jack')""")==case1
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_unique_rewards_v1')""")==old_rewards
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_records_v1')""")==old_records
                    assert page.locator("#caseRewardCount").inner_text()=="0"
                    assert page.locator("#caseUnlockToast").is_hidden()
                    page.set_viewport_size({"width":320,"height":790})
                    assert not page.evaluate(
                        "() => document.documentElement.scrollWidth > window.innerWidth+1"), (
                        name+" case002 overflows 320px vertical phone")
                    assert not errors, name+" page errors: "+str(errors)
                    page.screenshot(path=str(SHOTS/f"{name}-resumed-002-320.png"))
                    # Return to the actual main menu and exercise the new
                    # *read-only* combined archive with two valid earned seals,
                    # one unfinished reward receipt and one orphaned seal.
                    page.goto(origin+"/index.html",wait_until="domcontentloaded")
                    page.evaluate("""() => {
                        const e=window.BirminghamCase002Engine;
                        const a=window.BirminghamCase002Achievements;
                        const pairs=[
                            ['jack','trainEscape'],['finn','trainTruth'],
                            ['samuel','trainDeal']
                        ];
                        const rows=pairs.map(([heroId,ending],i)=>({
                           caseId:'002',heroId,ending,attemptId:'unified-test-'+i,
                           started:1700000000000+i*1000,
                           finished:1700000000500+i*1000,evidence:[],
                           witnesses:{ada:'protected',tommy:'detained',mercer:'located'},
                           flags:{}
                        }));
                        localStorage.setItem(e.RECORD_KEY,JSON.stringify(rows));
                        localStorage.setItem(e.REWARD_KEY,JSON.stringify([
                            '002:jack:trainEscape','002:finn:trainTruth',
                            '002:eleanor:trainControl'
                        ]));
                        localStorage.setItem(a.KEY,JSON.stringify([
                          {id:'two-tracks',hero:'jack',
                           attemptId:'unified-test-0',scene:'P02'},
                          {id:'eight-clues',hero:'finn',
                           attemptId:'unified-test-1',scene:'P02'}
                        ]));
                    }""")
                    archive_before=page.evaluate("""() => Object.fromEntries([
                       window.BirminghamCase002Engine.RECORD_KEY,
                       window.BirminghamCase002Engine.REWARD_KEY,
                       window.BirminghamCase002Achievements.KEY,
                       window.BirminghamCase002Engine.SAVE_PREFIX+'jack'
                      ].map(k=>[k,localStorage.getItem(k)]))""")
                    page.locator("#storyStart").click()
                    archive=page.locator("#campaignSecondCaseAchievements")
                    if not archive.is_visible():
                        print("UNIFIED_ARCHIVE_DIAGNOSTIC",{
                         "screen":page.locator("#campaignAchievements").is_visible(),
                         "bridge":page.evaluate("() => typeof window.BirminghamCase002CampaignArchive"),
                         "graph":page.evaluate("() => typeof window.BirminghamCase002Data"),
                         "achievements":page.evaluate("() => typeof window.BirminghamCase002Achievements"),
                         "sections":page.locator("#campaignAchievements .campaign-content").inner_text()[:650],
                         "archive_count":archive.count(),
                         "errors":errors,
                        },flush=True)
                    assert archive.is_visible(), "Case 002 common archive not visible"
                    # Both cases remain present and discoverable, but long
                    # collections start folded instead of forcing deep scroll.
                    first_fold=page.locator("#campaignFirstCaseAchievements")
                    assert first_fold.is_visible()
                    assert first_fold.get_attribute("open") is None
                    assert first_fold.locator(".campaign-award").count()==18
                    milestones=page.locator("#campaignSecondCaseMilestones")
                    assert milestones.is_visible()
                    assert milestones.get_attribute("open") is None
                    assert archive.locator(".campaign-002-achievement").first.is_hidden()
                    jumps=page.locator("#campaignAchievements .campaign-002-jumps")
                    assert jumps.locator("button").count()==3
                    jumps.locator('[data-jump-to="campaignFirstCaseAchievements"]').click()
                    assert first_fold.get_attribute("open") is not None
                    assert first_fold.locator(".campaign-award").first.is_visible()
                    jumps.locator('[data-jump-to="campaignSecondCaseAchievements"]').click()
                    assert archive.is_visible()
                    milestones.locator("summary").click()
                    assert milestones.get_attribute("open") is not None
                    assert archive.locator(".campaign-002-achievement").first.is_visible()
                    assert archive.locator(".campaign-002-achievement").count()==18
                    assert archive.locator('.campaign-002-achievement[data-unlocked="true"]').count()==2
                    assert archive.locator(".campaign-002-reward-group").count()==5
                    # In-case and shared archives must enforce the SAME
                    # no-spoiler contract for unopened milestone conditions.
                    assert archive.locator(
                       '.campaign-002-achievement[data-unlocked="false"]').count()==16
                    locked=archive.locator(
                       '.campaign-002-achievement[data-unlocked="false"]')
                    assert locked.locator("strong").first.inner_text()==(
                        "НЕИЗВЕСТНОЕ ДОСТИЖЕНИЕ")
                    assert locked.locator("p").first.inner_text()==(
                        "Условие откроется после получения.")
                    assert "Доказать убийство Эдварда Хейла" not in (
                        "\n".join(locked.all_inner_texts()))
                    earned=archive.locator(
                       '.campaign-002-achievement[data-achievement-id="two-tracks"]')
                    assert earned.locator("strong").inner_text()=="Два следа на карте"
                    assert earned.locator("p").inner_text()==(
                       "Исследовать два независимых маршрута.")
                    assert archive.locator('.campaign-reward-card[data-verified="true"]').count()==2
                    assert "2 / 35" in archive.locator(".campaign-intro").first.inner_text()
                    assert "Ключей наград без подтверждённого прохождения: 1" in archive.inner_text()
                    assert "Уникальных прохождений без записанного знака: 1" in archive.inner_text()
                    assert "3 / 18" not in archive.inner_text(), (
                        "A fabricated achievement must never be credited"
                    )
                    page.locator('#campaignAchievements [data-open-section="campaignHistory"]').click()
                    assert page.locator("#campaignSecondCaseHistory").is_visible()
                    assert page.locator(".campaign-002-attempt").count()==3
                    history_jumps=page.locator("#campaignHistory .campaign-002-jumps")
                    assert history_jumps.locator("button").count()==3
                    history_jumps.locator('[data-jump-to="campaignSecondCaseHistory"]').click()
                    assert page.locator("#campaignSecondCaseHistory").is_visible()
                    assert page.evaluate("""() => document.activeElement.id""")==(
                        "campaignSecondCaseHistory"
                    )
                    summary=page.locator("#campaignHistory .campaign-summary").inner_text()
                    assert "4 / 100" in summary, (
                        "One Case 001 and three Case 002 unique outcomes must share the total"
                    )
                    assert "4" in summary
                    page.locator('#campaignHistory [data-open-section="campaignDossiers"]').click()
                    assert page.locator("#campaignDossiers").is_visible()
                    assert page.locator('.campaign-002-card-title[data-case-id="002"]').count()==5
                    hero_jumps=page.locator("#campaignDossiers .campaign-002-jumps")
                    assert hero_jumps.locator("button").count()==5
                    hero_jumps.locator('[data-jump-to="campaignHerofinn"]').click()
                    assert page.evaluate("""() => document.activeElement.id""")==(
                        "campaignHerofinn"
                    )
                    assert page.locator(
                        "#campaignDossiers .campaign-002-back-to-heroes").count()==5
                    page.set_viewport_size({"width":320,"height":790})
                    assert hero_jumps.locator("button").first.evaluate(
                        "el => parseFloat(getComputedStyle(el).fontSize)")>=13
                    assert page.locator(
                        "#campaignAchievements .campaign-002-metric small").first.evaluate(
                        "el => parseFloat(getComputedStyle(el).fontSize)")>=12
                    hero_jumps.locator('[data-jump-to="campaignHerosamuel"]').click()
                    page.locator(
                        "#campaignHerosamuel .campaign-002-back-to-heroes").click()
                    assert page.evaluate(
                        "() => document.activeElement.dataset.jumpTo")=="campaignHerojack"
                    assert not page.evaluate(
                        "() => document.documentElement.scrollWidth > window.innerWidth+1")
                    page.set_viewport_size({"width":390,"height":844})
                    assert "В работе: «Гостья под дождём»" in page.locator(
                        "#campaignDossiers .campaign-card").first.inner_text()
                    assert "Продолжается: P02" not in page.locator(
                        "#campaignDossiers .campaign-card").first.inner_text()
                    assert page.locator(
                        '#campaignDossiers .campaign-tags.campaign-002-tags span[data-unlocked="true"]').count()==3
                    archive_after=page.evaluate("""() => Object.fromEntries([
                       window.BirminghamCase002Engine.RECORD_KEY,
                       window.BirminghamCase002Engine.REWARD_KEY,
                       window.BirminghamCase002Achievements.KEY,
                       window.BirminghamCase002Engine.SAVE_PREFIX+'jack'
                      ].map(k=>[k,localStorage.getItem(k)]))""")
                    assert archive_after==archive_before, (
                        "Viewing the shared archive must never write Case 002 state"
                    )
                    assert page.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_records_v1')""")==old_records
                    page.set_viewport_size({"width":320,"height":790})
                    assert not page.evaluate(
                        "() => document.documentElement.scrollWidth > innerWidth + 1"
                    ),name+" combined archive overflows 320px phone"
                    page.screenshot(path=str(SHOTS/f"{name}-unified-archive-320.png"))
                    assert not errors, name+" archive JS errors: "+str(errors)
                    context.close()
                    # Cross-case continuity: a returning player must see
                    # the right save/hero on map, Case 001 and Case 002.
                    continuity=browser.new_context(
                        viewport={"width":390,"height":844},is_mobile=True,
                        device_scale_factor=2,has_touch=True)
                    returning=continuity.new_page()
                    returning.route("https://telegram.org/js/telegram-web-app.js",
                                    lambda route:route.abort())
                    returning.goto(origin+"/index.html",wait_until="domcontentloaded")
                    returning.evaluate("""(raw) => {
                        const fin={
                         node:'intro',items:[],flags:{},trail:[],
                         ending:null,started:1700000000000,health:100,
                         riskSeen:[],bandaged:false,medicalKits:0
                        };
                        localStorage.setItem('birmingham_case_smol_heath_v1_finn',
                          JSON.stringify(fin));
                        localStorage.setItem('birmingham_case_smol_heath_v1_jack',
                          JSON.stringify({...fin,node:'endingRescue',
                            ending:'endingRescue',started:1699999999000}));
                        // Jack was the last viewed hero, but his 001 story
                        // is finished. The unfinished Finn run must win.
                        localStorage.setItem('birmingham_hero_selection_v1','jack');
                        const jack=JSON.parse(raw);
                        const copied={...jack,hero:'finn',
                            startedAt:jack.startedAt+1000,
                            attemptId:'002-finn-test-copy'};
                        localStorage.setItem('birmingham_case002_draft_v3_jack',
                          raw);
                        localStorage.setItem('birmingham_case002_draft_v3_finn',
                          JSON.stringify(copied));
                        // A still newer completed 002 save must not
                        // displace Finn's unfinished investigation.
                        localStorage.setItem('birmingham_case002_draft_v3_victor',
                          JSON.stringify({...jack,hero:'victor',node:'Z01',
                            visited:[...new Set([...jack.visited,'Z01'])],
                            finished:true,ending:'trainTruth',
                            startedAt:jack.startedAt+2000,
                            completedAt:jack.startedAt+2500,
                            attemptId:'002-victor-completed'}));
                        localStorage.setItem('birmingham_case002_draft_v3_samuel',
                          JSON.stringify({...jack,hero:'samuel',
                            attemptId:'002-corrupt-history',
                            startedAt:jack.startedAt+3000,
                            history:'not an array'}));
                    }""",case2)
                    original_finn=returning.evaluate("""() =>
                        localStorage.getItem('birmingham_case_smol_heath_v1_finn')""")
                    returning.locator("#districtsCard").click()
                    status=returning.locator("#campaignDistrictState")
                    assert status.is_visible()
                    assert "В РАБОТЕ: 1 · ЗАВЕРШЕНО: 1" in status.inner_text()
                    assert "Финн О’Коннор" in status.inner_text()
                    assert "ПРОДОЛЖИТЬ" in returning.locator(
                        "#launchFirstCase").inner_text()
                    returning.locator("#launchFirstCase").click()
                    assert returning.locator(
                        '#heroCards .hero-card.active').inner_text().find("Финн")>=0
                    assert "ПРОДОЛЖИТЬ" in returning.locator(
                        "#heroSelection .hero-begin").inner_text()
                    assert returning.locator(
                        '#heroCards .hero-card.active .hero-case-progress'
                        ).get_attribute("data-status")=="active"
                    assert returning.locator(
                        '#heroCards .hero-card:nth-child(1) .hero-case-progress'
                        ).get_attribute("data-status")=="finished"
                    returning.locator("#heroSelection .hero-close").click()
                    assert returning.evaluate(
                        "() => document.activeElement.id")=="launchFirstCase"
                    returning.locator('.map-pin[data-district="digbeth"]').click()
                    assert "В РАБОТЕ: 2 · ЗАВЕРШЕНО: 1" in status.inner_text()
                    assert "Не удалось прочитать 1 сохранение" in (
                        status.inner_text())
                    assert "ПРОДОЛЖИТЬ" in returning.locator(
                        "#launchSecondCase").inner_text()
                    returning.wait_for_function("""() => {
                        const y=document.querySelector('#districtCase')
                          .getBoundingClientRect().top;
                        return y>=0 && y<innerHeight-90;
                    }""",timeout=8000)
                    returning.locator("#launchSecondCase").click()
                    returning.wait_for_url("**/preview/case002-prototype/index.html?from=map")
                    assert returning.locator("#caseBriefing").is_hidden()
                    assert returning.locator("#hero").input_value()=="finn"
                    assert returning.locator(
                        '#heroGallery [data-hero="finn"]').get_attribute(
                            "aria-pressed")=="true"
                    assert returning.locator("#resume").is_visible()
                    samuel=returning.locator('#heroGallery [data-hero="samuel"]')
                    assert samuel.get_attribute("data-save-status")=="damaged"
                    assert "ПОВРЕЖДЕНО" in samuel.inner_text()
                    samuel.click()
                    assert returning.locator("#resume").is_hidden()
                    assert "Сохранение повреждено" in returning.locator(
                        "#selectedHeroStatus").inner_text()
                    returning.locator('#heroGallery [data-hero="finn"]').click()
                    assert returning.locator("#resume").is_visible()
                    returning.locator("#case002MapReturn").click()
                    returning.wait_for_url("**/index.html#district-digbeth")
                    returning.wait_for_function("""() =>
                        !document.querySelector('#campaignDistrictState').hidden &&
                        document.querySelector('#campaignDistrictState')
                          .textContent.includes('В РАБОТЕ: 2')
                    """)
                    assert returning.evaluate("""() =>
                        localStorage.getItem('birmingham_case_smol_heath_v1_finn')""")==original_finn
                    assert not returning.evaluate(
                        "() => document.documentElement.scrollWidth > innerWidth+1")
                    continuity.close()
                    # Silent loss of a Case 001 achievement write must NEVER
                    # show the player a celebratory popup or a phantom seal.
                    restricted=browser.new_context(
                        viewport={"width":375,"height":812},is_mobile=True,
                        device_scale_factor=2,has_touch=True)
                    blocked=restricted.new_page()
                    blocked.route("https://telegram.org/js/telegram-web-app.js",
                                  lambda route:route.abort())
                    blocked.goto(origin+"/index.html",wait_until="domcontentloaded")
                    blocked.evaluate("""() => localStorage.setItem(
                       'birmingham_case_smol_heath_v1_jack',JSON.stringify({
                        node:'endingPower',items:[
                          'envelope','key','invoice','receipt','route',
                          'ledger','testimony','note','witness','ash','overheard'
                        ],trail:['intro','office','pump'],
                        flags:{},started:1770000000000,health:75,riskSeen:[]
                       }))""")
                    blocked.add_init_script("""(() => {
                       const original=Storage.prototype.setItem;
                       Storage.prototype.setItem=function(key,value){
                        // Simulate Safari acknowledging a write while quietly
                        // discarding it. Other localStorage keys still work.
                        if(key==='birmingham_campaign_awards_v1'||
                           key==='birmingham_campaign_unique_rewards_v1')
                          return;
                        return original.call(this,key,value);
                       };
                    })()""")
                    blocked.reload(wait_until="domcontentloaded")
                    blocked.evaluate("""() => document.dispatchEvent(
                      new CustomEvent('birmingham:case-findings-changed'))""")
                    assert blocked.locator(".campaign-unlock-popup").count()==0, (
                        name+" phantom achievement announced after discarded write")
                    assert blocked.evaluate("""() => localStorage.getItem(
                        'birmingham_campaign_awards_v1')""") is None
                    blocked.locator("#storyStart").click()
                    assert blocked.locator(
                        "#campaignFirstCaseAchievements .campaign-award.unlocked"
                    ).count()==0
                    assert blocked.locator(
                        "#campaignFirstCaseAchievements .campaign-reward-card.earned"
                    ).count()==0
                    restricted.close()
                    # Isolated completed Case 001: read-only finale over a
                    # verified ending, no interference with the shared archive.
                    terminal=browser.new_context(
                        viewport={"width":320,"height":790},is_mobile=True,
                        device_scale_factor=2,has_touch=True)
                    ended=terminal.new_page()
                    ended.route("https://telegram.org/js/telegram-web-app.js",
                                lambda route:route.abort())
                    ended.goto(origin+"/index.html",wait_until="domcontentloaded")
                    ended.locator("#districtsCard").click()
                    ended.locator('.map-pin[data-district="small-heath"]').click()
                    ended.locator("#launchFirstCase").click()
                    ended.locator("#heroSelection .hero-begin").click()
                    ended.locator("#case001Briefing .briefing-start").click()
                    ended.evaluate("""() => {
                        const key='birmingham_case_smol_heath_v1_jack';
                        const save=JSON.parse(localStorage.getItem(key));
                        save.node='endingTruth';
                        save.health=85;
                        save.items=['key','envelope','receipt','ledger',
                                    'invoice','route'];
                        localStorage.setItem(key,JSON.stringify(save));
                        localStorage.setItem('birmingham_case_v20_findings_jack',
                          JSON.stringify({started:save.started,
                            deductions:['След склада D-17','Путь груза'],
                            reactions:[]}));
                        window.BirminghamCase.resume();
                    }""")
                    finale=ended.locator("#caseGame .v33-ending-report")
                    assert finale.is_visible()
                    assert finale.get_attribute("aria-label")=="Итог Дела №001"
                    assert "ДЕЛО №001 ЗАКРЫТО" in finale.locator(
                        ".v33-ending-head small").inner_text()
                    assert finale.locator(".v33-ending-metrics>div").count()==3
                    assert finale.locator(
                        ".case001-finale-actions button").count()==2
                    assert ended.locator(
                        "#caseGame .case-paper>.case-section-label").last.inner_text()==(
                            "СЛЕДУЮЩИЙ ШАГ")
                    materials=finale.locator(".case001-finale-materials")
                    assert "6 УЛИК" in materials.locator("summary").inner_text()
                    assert "2 СВЯЗЕЙ" in materials.locator("summary").inner_text()
                    materials.locator("summary").click()
                    assert materials.evaluate("el => el.open")
                    assert materials.locator("li").count()==8
                    for finale_width in (320,390):
                        ended.set_viewport_size(
                            {"width":finale_width,"height":790})
                        assert not ended.evaluate(
                            "() => document.documentElement.scrollWidth > innerWidth+1"
                        ), name+" completed Case 001 overflows "+str(finale_width)+"px"
                    finale.locator(".case001-finale-actions button").first.click()
                    assert ended.locator("#campaignAchievements").is_visible()
                    once=ended.evaluate("""() => ({
                       records:JSON.parse(localStorage.getItem(
                         'birmingham_campaign_records_v1')||'[]').length,
                       unique:Object.keys(JSON.parse(localStorage.getItem(
                         'birmingham_campaign_unique_rewards_v1')||'{}')).length
                    })""")
                    assert once["records"]==1 and once["unique"]==1
                    ended.evaluate("() => window.BirminghamCase.resume()")
                    ended.locator(
                        ".case001-finale-actions button.secondary").click()
                    assert ended.locator("#districts").is_visible()
                    assert ended.evaluate("""() => ({
                       records:JSON.parse(localStorage.getItem(
                         'birmingham_campaign_records_v1')||'[]').length,
                       unique:Object.keys(JSON.parse(localStorage.getItem(
                         'birmingham_campaign_unique_rewards_v1')||'{}')).length
                    })""")==once, name+" finale must not duplicate rewards"
                    terminal.close()
                    print("PASS "+name+": cross-case archive deep links, Digbeth "
                          "return, Case001 saved-write acknowledgement and no "
                          "phantom notifications; 002 resume and archives intact")
                finally:
                    browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=="__main__":
    run()

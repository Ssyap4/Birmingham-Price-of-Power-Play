"""Art-specific acceptance: 7 genuine terminal actions from replay-validated fixtures,
plus graceful image failure. Test contexts only, no production or user storage."""
from pathlib import Path
import functools, http.server, threading, subprocess, json, contextlib
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"work/case003-prototype";OUT.mkdir(parents=True,exist_ok=True)
CASES=json.loads(subprocess.check_output(["node",str(ROOT/"tests/case003/visual-fixtures.cjs")],cwd=ROOT,encoding="utf-8"))
KEY="birmingham_case003_draft_v1_"
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,outputfile):
  with contextlib.suppress(BrokenPipeError,ConnectionResetError,ConnectionAbortedError):super().copyfile(source,outputfile)
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
URL=f"http://127.0.0.1:{server.server_port}/preview/case003-prototype/play.html"
def ctx_for(b,width):
 return b.new_context(viewport={"width":width,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
def verify_art(p,ending):
 p.wait_for_function("document.querySelector('#sceneVisual img')?.naturalWidth===720 && document.querySelector('#sceneVisual img')?.naturalHeight===900")
 assert p.locator("#sceneVisual img").get_attribute("data-art-id")==ending
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 for i,c in enumerate(CASES):
  ctx=ctx_for(b,[320,390,430][i%3]);p=ctx.new_page();p.set_default_timeout(7000)
  errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
  p.goto(URL)
  p.evaluate("([key,value])=>localStorage.setItem(key,JSON.stringify(value))",[KEY+c["hero"],c["slot"]])
  p.locator("#choose").tap();p.locator('[data-hero="'+c["hero"]+'"]').tap();p.locator("#resume").tap()
  p.locator('[data-action="'+c["action"]+'"]').tap()
  verify_art(p,c["ending"])
  result=p.evaluate("key=>JSON.parse(localStorage.getItem(key))",KEY+c["hero"])
  assert result["state"]["ending"]==c["ending"] and len(result["records"])==1
  assert p.locator("#award").is_visible()
  p.screenshot(path=str(OUT/("visual-"+c["ending"]+".png")),full_page=True)
  p.reload();p.locator("#choose").tap();p.locator('[data-hero="'+c["hero"]+'"]').tap();p.locator("#resume").tap()
  verify_art(p,c["ending"]);assert p.locator("#award").is_hidden()
  assert p.evaluate("key=>JSON.parse(localStorage.getItem(key))",KEY+c["hero"])==result
  assert not errors,errors
  ctx.close();print(c["ending"],"PASS",flush=True)
 ctx=ctx_for(b,390);p=ctx.new_page();p.set_default_timeout(7000)
 p.route("**/case003-a01.webp",lambda route:route.abort())
 p.goto(URL);p.locator("#choose").tap();p.locator("#begin").tap()
 p.locator('[data-action="continue"]').tap()
 p.locator("#sceneVisual .artNotice").wait_for(state="visible")
 assert p.locator("#sceneText").inner_text() and p.locator('[data-action="glass"]').is_enabled()
 p.locator('[data-action="glass"]').tap();verify_art(p,"A02")
 ctx.close();b.close()
 print("missing-image fallback PASS",flush=True)
server.shutdown()

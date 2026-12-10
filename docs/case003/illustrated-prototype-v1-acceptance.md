# CASE003 illustrated prototype v1 — local acceptance

Implementation: be6329b0d25cec4eb324ae46a30d54aa535d3dfa, branch feat/case003-illustrated-v1. Base art approval 81e1be0d79fb62abc2a0b55ac0c0a0e274840d06. Codex Sol 6.2 art unchanged.

Remote Desktop Commander reconnected. The old checkout was absent at its expected Desktop path; cloned the new isolated branch into Desktop/BirminghamDev/repository without overwriting existing project directories. Git HEAD matched implementation. Node 24.22.3, Python 3.12.4, Playwright 1.65.2, Pillow 11.3.0.

Executed on Alina-PC:
- node preview/case003-prototype/build.cjs: PASS, 127347 byte generated HTML, actual 83 SHA256 and Git blob SHA1 checked against final approval.
- node --test tests/case003/*.test.js: 27/27 PASS (including 35 logical hero/outcome combinations).
- python tests/case003/decode-art.py: 83/83 full RGB WebP decode at 720x900.
- python tests/case003/browser-prototype.py: Chromium 390x844 file:// PASS, WebKit 320x844 loopback HTTP PASS, 33.87 seconds, exit 0. Real taps, current scene image ID and dimensions, no overflow, evidence and deduction, alternative provenance ending, reload/resume, damaged save confirmation, independent hero slots, duplicate reward protection.
- python tests/case003/browser-art-edge.py: Z01-Z07 PASS and missing-image fallback PASS, exit 0, 11.81 seconds. Chromium 320/390/430. Seven final actions are actual taps from replay-validated prefinal fixtures spanning all five heroes; not seven full UI playthroughs. Check art, terminal save, unique reward, reopened result and unchanged record. Deliberately blocked A01 image; narrative and A02 continuation survived.
- Reviewed actual Chromium screenshots of workshop, conclusion journal and ending. Screenshots in work/case003-prototype, ignored. Fixed bottom nav is intentional; full-page screenshots show it at viewport boundary; real taps and scroll passed.
- Source graph, narrative, state schema, rewards, accepted art, old game remain unchanged. No physical iPhone, Telegram, production CI or release. No integration into common campaign or music yet.

Open generated preview/case003-prototype/play.html in local browser with the repository assets beside it. Not a public deployment. Next wave: campaign integration planning and targeted common-entry/save/profile/return compatibility, align visual language with shared game, then release-class checks before any approved publication. Do not silently replace V107.

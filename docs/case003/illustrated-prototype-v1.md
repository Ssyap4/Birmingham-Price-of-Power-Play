# CASE003 illustrated prototype v1
Base: 81e1be0d79fb62abc2a0b55ac0c0a0e274840d06 (complete independent art approval). Branch: feat/case003-illustrated-v1. Art production: Codex Sol 6.2. No new mechanics, state schema changes, stable game modifications or deployment.

All 83 approved art records resolve from the final approval and plan, not a guessed path. Build hard-fails for missing/modified binary, wrong hash, duplicate, mismatched manifest, invalid file signature or budget; SHA256 and Git blob SHA1 recomputed from actual bytes on every build. Independent Pillow decoder test checks 83 RGB WebP 720x900. The 73 playable nodes including seven endings have full uncropped frames; briefing has its own image. Eight NPC portraits appear once per speaking character per scene, the ninth (Cole) is archival in the already-collected body clue, never a living speaker. Evidence thumbnails are based only on previously visited grant nodes, never on future or uncollected clues. No new tab; navigation still four buttons. Compact reading header, image error fallback leaves text and actions available. No change to graph, narrative, save schema, rewards or other modes.

Build: node preview/case003-prototype/build.cjs
Logic and art checks: node --test tests/case003/*.test.js
Decode: python tests/case003/decode-art.py
Browser: python tests/case003/browser-prototype.py
Existing browser routes extended to assert scene ID, actual dimensions and no overflow after each real tap; preserve prior save, deductions, damage and repeat-reward assertions. New tests are pending actual execution at the time this document is written; never treat authored tests as a PASS. Remote Commander reported no connected device in either authorized account; direct container checkout is unavailable. Use isolated branch CI if available. No physical iPhone, campaign menu or shared archive/music integration yet.

# CASE003 independent art review — wave 1

Reviewed exact source commit: 08d4604f9ed2bcad71c384c29837a279630a1af4. All 83 images were fetched as base64 from GitHub and visually opened. Independent tree-to-plan and tree-to-manifest check: 83/83 actual binary paths, sizes and Git blob IDs match; 83 unique Git blobs, all declared dimensions RGB WebP 720×900, no file exceeds 256 KiB. Total 8,893,826 bytes; max B00 220,388 bytes. Manifest SHA-256/source hashes are unique as declared, not independently recomputed. Codex reports full decoding and 11/11 targeted tests; those tests were not repeated locally. No new browser test or full CI run. Remote Desktop account check unavailable. Main remains 3202991bac2bfb86cc3cec151f7b8026c5a19172. Candidate commit adds only 83 WebP files and two art documents.

## Decision
69/83 art-approved at their exact Git blob IDs; 14/83 require targeted relighting before full approval. See art-review-wave1.json. Preserve all original candidate files and their manifest until targeted replacements; do not treat art-approved as runtime integration or publication.

Nine portraits are consistent with their scene counterparts. Briefing is the exact previously accepted WebP with an empty broken display. Workshop composition and recurring props are recognisable. Seven ending frames accepted; Z02 does not force either property outcome, Z07 does not depict a specific playable hero, torn cuff is confined to D03a. Changes in incidental framing and safe visibility in A01a are nonblocking; no general regeneration. D01/HJ01 and related scenes use lighter diffuse exterior light than D00; acceptable as late dusk stylization, optional harmonization only, no mandatory replacement.

## Required correction: continuity of time
D05 clearly establishes night. Several chapter V scenes and their hero counterparts return to full daylight; D03/D03a also use strong daylight in chapter IV. Correct ONLY these 14:
- D03: Supplier interior is lit by strong daylight; relight to cool late dusk, warm practical lamp; preserve the clamp drawing and separate location.
- D03a: Daylight outside and sun patches on the counter; relight to dusk, preserve cuff tear and comparison sketch.
- E00: Pale sky outside after D05 establishes night; darken outside to night, preserve the three envelopes and readable warm lamp.
- E01: Bright daytime window in Voss's office; use night outside, warm desk lamp and preserve face and unmarked sheet.
- E01a: Bright daylight window; match E01 night lighting and preserve the chairs, clock and unsigned sheet.
- E02: Daylight visible through shutter slats and window; use night exterior, preserve the ring, watch, tray and Darn.
- E02a: Daylight visible through shutters and window; match E02 night lighting, preserve empty compartments and cloth.
- E03: Daylight behind Ash; use night exterior, warm practical light, preserve face and open case.
- E03a: Daylight behind Ash; match E03 night lighting and preserve envelopes.
- E04: Direct sunlight through storeroom window; replace with warm lamp light and faint nighttime exterior, preserve empty shelves, door and inventory.
- HF03: Daylight through Darn's window and shutters; match E02 night environment, preserve gesture and party tag.
- HE03: Daylight outside Ash's window; match E03 night environment, preserve papers and open briefcase.
- HV03: Bright daytime window in Voss's office; match E01 night lighting, preserve clock, person and sheet.
- HS03: Direct sunlight beams in storeroom; match E04 night lighting, preserve door hardware and empty shelves.

Prefer edit/relighting of original frames, retain faces, architecture, clothes, objects, geometry and composition. No global dark filter that obscures faces, readable props or gestures. D03/D03a are dusk, not full night; E and linked hero scenes night. Match E05/D05 and HJ03 for exterior reference. No new scenes, no regenerated accepted frames. Retain 720×900 RGB WebP, budget 13 MiB, max 256 KiB, update only corresponding candidate manifest entries and continuity notes with new hashes. Return exact replacement commit, changed IDs, technical verification and comparison gallery. Independent final visual review before runtime integration. Do not change main, earlier game, mechanics, or publish.

Review decision is stored separately so Codex's original manifest remains an immutable record of its submitted candidates. No code or asset bytes changed by this review.

# Colored pictograph illustration spec (one SVG per character)

File: app/assets/pictos/<id>.svg   (id from the slice, e.g. b1_p016.svg)

Canvas: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260">` — no width/height attributes.
Three stages left to right, each in its own group, plus two arrows:

1. `<g class="s1">` x 0–250: a COLORFUL flat-style illustration (simple shapes, bold outlines #3a2a1e stroke-width 3–4,
   cheerful fills) of the real thing or scene the character depicts, following the etymology
   (e.g. 女: a kneeling woman with hands crossed; 明: sun + crescent moon; 休: a person resting against a tree;
   好: a mother holding a child; 雨: a cloud with falling drops; 森: three trees).
   For abstract characters, draw the concrete scene the etymology describes.
2. `<g class="arrow a1">` a small curved arrow around x 255–295 (stroke #c9b8a6, no fill, rounded caps, with a head).
3. `<g class="s2">` x 300–470: the ANCIENT FORM (oracle-bone/seal-like) drawn as thick rounded brush paths
   (stroke #8a4b2a, stroke-width 10–14, stroke-linecap round, stroke-linejoin round, fill none), visibly
   simplifying the picture in stage 1 — a stylised bridge between the picture and the modern character.
   Put each stroke in its own <path class="st"> so the app can animate them drawing in order.
4. `<g class="arrow a2">` second arrow around x 475–515.
5. `<g class="s3">` x 520–720: the modern character as text:
   `<text x="620" y="190" text-anchor="middle" font-size="170" class="hz" fill="#c8372d">好</text>`
   (font-family is supplied by the app; do not set it).
   Optionally one small colored accent near it (e.g. a tiny heart for 好) — keep it subtle.

Rules
- Pure static SVG: NO <script>, NO event attributes (onload…), NO external hrefs/images, NO <foreignObject>, NO <style> blocks,
  NO CSS animation (the app animates the .s1/.s2/.s3/.arrow/.st classes itself). Inline presentation attributes only.
- Keep each file under ~7 KB: prefer circles, ellipses, rects, simple paths. Use a friendly palette, e.g.
  skin #f6c9a0, hair #3a2a1e, red #e8554a, gold #f2b632, sky #7cc6f2, leaf #5bb35b, wood #a86b3c, water #4aa3df, cloth #7a6ad8.
- Stage 1 must be recognisable and centered in its area (roughly fits in box x 15–240, y 20–240).
- Do not copy the book's cartoons; draw your own simple illustration of the concept.
- Validate every file parses as XML:  python -c "import glob,xml.dom.minidom as m;[m.parse(f) for f in glob.glob(r'<dir>\*.svg')];print('ok')"

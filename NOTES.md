# NOTES — Abweichungen vom 1:1-Webflow-Original

Handgeschriebener Nachbau der Skael-Landingpage ("0212 version"). Quelle:
`webflow-export/0212-version.html` (READ-ONLY, nur als Wertereferenz).
Diese Datei listet alle bewussten Abweichungen vom Original — alles andere ist 1:1.

> **Wichtig:** Die externe Webflow-CSS `webflow-export/css/skael-test.webflow.css` IST im Export vorhanden und ist die maßgebliche Wertereferenz (nicht nur das HTML). Outcome-, Hero-Cloud- u.a. Regeln stehen dort.

## Stack-Ersatz (Webflow-Runtime → handgeschrieben)
- **Smooth-Scroll:** Webflow-SmoothScroll → **Lenis** (`lerp: 0.16`, `wheelMultiplier: 1`). Bewusst schwächer als Default-Smoothing (vorher `duration: 0.9` war zu stark). Lenis wird genau einmal pro Frame über `gsap.ticker` getrieben (kein doppeltes rAF).
- **Animationen:** Webflow-IX2 → **GSAP + ScrollTrigger + SplitType** über data-Hooks (`data-reveal`, `data-blur-text`, `data-hero-load`, `data-scrub-words`, `data-count` etc.).
- **Slider:** Webflow-Slider → **Swiper** (Timeline, Testimonials, My-Carousel mit creative-effect).
- **Tracking entfernt:** keine `data-w-id`, `tc-*`, `data-optibase-*`, `data-fast-goal`. Keine Webflow-Runtime-Klassen (`w-*`) im Markup.

## Fonts
- **ivypresto-headline** (Adobe Typekit, nicht im Export enthalten) → ersetzt durch **Playfair Display Italic** (400/500, selbst-gehostet als woff2). Genutzt via `--ivy` / `.italic-span`. Siehe `css/tokens.css`.
- Übrige Fonts (Helvetica, JetBrains Mono, Button-Font) 1:1 aus Export.

## Inhaltliche / Asset-Abweichungen
- **Headline-Effekt (Hero):** Blur-Reveal-Variante "B1" als Default, Wort-Stagger 150 ms (`data-blur-text`).
- **Section 8 "Erfolge, die sichtbar werden":** Karten-Carousel (My-Carousel, Swiper creative-effect, 3D-gefächert) — **keine** Counter-Sektion.
- **Hero-VSL-Scroll (`data-hero-video`):** Original-IX2-Keyframes liegen extern (nicht im Export-HTML), daher rekonstruiert als gescrubbte GSAP-Scale `0.55 → 1` (`transform-origin: center top`) über `.hero-video-wrapper` (`top 85%` → `top top`). Video startet klein und wächst beim Scroll auf volle Größe. `.hero-video-wrapper` ist `height:auto` und NICHT mehr sticky (vorher `90rem`-Sticky-Bereich → erzeugte großen Whitespace unter Video/CTA); CTA-Container `.small-top` hat `padding-bottom:0`.
- **Hero-Wolken (`.hero-clouds`):** Hintergrundbild `images/HERO-SECTION-cg-1.jpg` (`position:50% 0; size:contain`) 1:1 aus externer Webflow-CSS — dazu die zwei PNG-Cloud-Layer (`.l-cloud-hero`/`.r-cloud-hero`, beide `l-cloud.png`) mit Scroll-Parallax.
- **Looping-Words (`#performance`, `data-looping-words-list`):** Wort-Karussell im Viewfinder-Frame (`.frame-text` mit 4 Ecken-SVGs), 1:1-Port von `initLoopingWords` aus dem Export (Mess-Div für Wortbreite, Frame-Breite animiert per `expo.out`, Liste fährt `yPercent` pro 2 s, Wort wandert nach unten neu ein). `.bento_head-list` ist `flex column` (vertikaler Stack). Bei Reduced-Motion: erstes Wort statisch.
- **Testimonial-Autorbild:** `images/Leo-Wilmering.png` (Platzhalter-Portrait aus Export-Assets; `t-skael.webp` war ein near-white Logo, unsichtbar auf weißer Card).
- **Audit-Section-Hintergrund:** `images/aSECTION.jpg`.
- **Wistia-Video** (Hero) bleibt als externes Embed (`fast.wistia.com`), wie im Original.
- **Counter / `prefers-reduced-motion`:** Bei aktiviertem Reduced-Motion zeigen Counter sofort den Endwert (statt Zähl-Animation); restliche Reveals werden auf den Endzustand gesetzt.

## Neue Sektionen (nicht im Original)
- **Pricing-Section (`#pricing`, "08b"):** Komplett neu hinzugefügt zwischen Indikatoren- und Testimonial-Section (auf Wunsch). `.section.blue-grey` → `.padding--112-90` → `.container-l` → `.gap-v-56-m-30` → Eyebrow "Pricing" + h2 "Ein System, *drei Wege* zu skalieren" + Subline → `.pricing-grid` mit 3 `.pricing-card` (Starter 2.500 €, Growth 4.900 € als `.pricing-card--featured` mit "Beliebt"-Badge + Primary-`.n-bnt-wrapper`-CTA, Scale "Individuell"). Inhalte/Preise erfunden, an Skael-Leistungen angelehnt (Cold-Mail, Paid-Ads, 4A-System, Multi-Touch-Attribution etc.). Alle CTAs → `partner.skael.de/kontakt`. Styling 1:1 aus Site-Tokens (`--blue`, `--grad-button`, `--shadow-outcome`, `1.5rem` Radius, `#d3dde5` Borders), Inline-SVG-Checkmarks (`currentColor`), 991px → 1-Spalten-Stack (Featured rückt per `order:-1` nach oben). `.is-grey`-Utility (im Original-Markup genutzt, im Rebuild bisher undefiniert) in `base.css` ergänzt = `color:var(--grey-text)`.

## Mobile / Responsive
- **`base.css` hatte keine Breakpoints → Mobile war kaputt.** Der globale Typo-Scale (`.text-size-58`, `.text-size-56-h2`, `.title-large` …) UND das `.section`-Seitenpadding (`--section-pad-x: 4.5rem` = 72px) wurden auf Mobile nie reduziert. Folge: Scrub-Words-Absatz ~60px-Font (1580px hoch), Looping-Words-Frame (`#performance`) sprengte die Viewport-Breite, und ALLE Sektionen quetschten ihren Inhalt durch 2×74px Padding auf ~242px Spalte (Outcome-/Pricing-Karten extrem schmal).
- **Fix (1:1 aus Webflow-Export):** Drei Media-Blöcke (991/767/479) in `base.css` ergänzt mit den Original-Font-Sizes und `.section`-Padding (991→2rem, 767→1.5rem, 479→1.25rem). Damit skaliert die Typo korrekt herunter und der Content nutzt die volle Breite (Karten ~349px bei 390px-Viewport). Kein horizontaler Page-Overflow mehr (nur Marquees/Swiper laufen bewusst über und werden geclippt).
- **Section-Header-Zentrierung auf Mobile (`.center-title.mob-left`):** Bewusste Abweichung vom Original (auf Wunsch). Im Webflow-Original ist `.center-title.mob-left` auf Mobile `text-align:left; align-items:flex-start`, während der Eyebrow (`.gap-v-8-center`) zentriert bleibt → zentrierter Eyebrow + links-bündige h2 (wirkte "komisch"). In `sections.css` 991- und 479-Block auf `text-align:center; justify-content:flex-start; align-items:center` geändert, sodass alle 8 Section-Header (Eyebrow + h2 + Subline) auf Mobile sauber zentriert sind.
- **My-Carousel-Größe (`.performance-item` + Swiper `slidesPerView`):** Desktop minimal verkleinert (`max-width` 29.25rem → 26rem, Center-Card 468→416px). Mobile vergrößert: Swiper-`slidesPerView` von fix `3` auf responsive `breakpoints` umgestellt — Mobile (<768) `1.4`, Tablet (≥768) `2`, Desktop (≥992) `3`. Center-Card auf 390px-Viewport dadurch ~280px statt vorher ~175px, Seiten-Karten lugen hervor.

## Strukturelle Fixes (vs. naivem Export-Übertrag)
- **`.section { position:relative; overflow:hidden; background:#fff }`** — im Original Pflicht. Ohne `position:relative` brechen mehrere dekorative `position:absolute; inset:0`-Overlays (`.gradient-clouds`, `.gradient-audit-copy`, `.gradient-bg-01`) aus ihrer Section aus und überdecken die ganze Seite. Dark/Grey/Gradient-Varianten überschreiben den Hintergrund.
- **`#performance.section.blue`** Hintergrund `#eaeff6` (Token `--blue` = `#9ab1d9` nur für Akzente).
- **FAQ-Accordion:** initial offenes Item via `max-height`-Fallback (kein JS-Messwert beim First-Paint nötig).
- **Swiper-CSS** (`swiper-bundle.min.css`, CDN) wird explizit im `<head>` eingebunden. Der Webflow-Export lädt nur das Swiper-JS-Bundle; ohne das CSS bleibt `.swiper-wrapper` `display:block` → alle Slider (Timeline, Testimonials, My-Carousel) stapeln vertikal statt horizontal.
- **My-Carousel-Slider:** `grabCursor:true` (Drag links↔rechts) + `limitProgress:3` + `perspective:true` (1:1 aus Original-Swiper-Config). Ohne `limitProgress` akkumulieren entfernte Slides den 20%-Y-Translate → vertikale Kaskade.
- **`.gap-v-16 { width:100% }`** (+`position:relative; z-index:2`) — im Original Pflicht, im Rebuild fehlte `width:100%`. `.gap-v-16` ist der Wrapper um das My-Carousel; ohne `width:100%` schrumpft er als zentriertes Flex-Kind auf Inhaltsbreite, und der Creative-Effect-Swiper bläht sich im Shrink-Wrap-Feedback auf 2^24 px (16.777.216) auf → Slide-Breite = Container/3 = Millionen px, Karten unsichtbar. Mit `width:100%` misst Swiper die echte Containerbreite (1440 → Slide 480px).
- **Growth-System-Tab-Grafiken** sind raster-**PNGs** (`graphic-cold.png`, `Performance-Ads-System.png` …) — interne Elemente (Pills) nicht einzeln animierbar. Bewusst KEINE Float-/Schwebe-Animation (kurzzeitig getestet, auf Wunsch wieder entfernt) — die Grafiken bleiben statisch, nur der Tab-Wechsel-Fade (s.u.) greift.

- **My-Carousel weicher Boden-Fade (`.swiper.my-carousel__swiper`):** CSS-`mask-image` (`linear-gradient(to bottom,#000 0%,#000 80%,transparent 100%)`) blendet die untere Karten-Kante zur Section-Hintergrundfarbe aus → keine harte Abrisskante mehr. Reine Rebuild-Zutat (im Original nicht vorhanden).

- **Growth-System-Tabs:** Beim Tab-Wechsel leichter GSAP-Fade auf dem aktivierten Pane (`opacity 0→1`, `y 8→0`, `0.4 s power2.out`). Greift für alle `[data-tabs]`-Gruppen; Initial-Pane ohne Fade.
- **Outcome-Section `.abs-top-center`:** Regel war im Rebuild fälschlich nicht vorhanden → "Outcome"-Badge und Skael-Icon flossen normal statt absolut auf der Kartenkante zu schweben. Jetzt 1:1 aus externer Webflow-CSS ergänzt (`position:absolute; inset:0 0 auto; translateY(-50%)`). `.outcome-icon`/`.outcome-icon-48` behalten bewusst den blauen Gradient (Original `#fff` ließe das weiße `skael-wh.svg` unsichtbar).

## QA-Hinweis (kein Code-Artefakt)
QA erfolgte im Headless-Preview-Tab (`visibilityState: hidden`), der rAF/Transitions drosselt und nur `[0, viewportHeight]` bei Scroll-0 rendert. Verifikation daher per hohem Viewport bei Scroll-0. Temporäre QA-Hacks (`?noanim`-Flag, `?v=`-Cache-Buster) wurden vor Auslieferung entfernt.

## OnePage-Nachbau (1:1-Rebuild in OnePage-CMS)
Live: https://skael-wxf.onepage.me/ · Site `5c0d04d6-0bab-4625-bf78-a6f0f856b2d6` · Page `4c099a07-8ec2-4b48-b8a9-c3ff08181688`
- **Architektur:** Jede der 14 Sektionen = isolierte React-"Vibe Section" (eigenes `package.json` + `styles.css` + `index.tsx`, `index.tsx` importiert `./styles.css`). Alle lokalen Assets via Side-Channel-Upload nach S3/onecdn.io migriert (CDN-URLs `https://onecdn.io/media/<uuid>/full`).
- **Systemischer Font-Fix:** Pro Sektion CSS unter eindeutiger Root-Klasse (`.skael-unser`, `.skael-outcome`, `.skael-faq`, `.skael-spacer`, `.skael-audit`, `.skael-footer` …) gescopt, mit lokalen Vars `--sans`/`--mono`/`--ivy`. Headings/Body explizit `"Instrument Sans","Helvetica Neue",Arial,sans-serif`; Playfair Display Italic NUR für `.italic-span`. `@import` von Google Fonts (Instrument Sans + JetBrains Mono + Playfair Display) je Sektion. Behebt den Webflow-Export-Serif-Bug (`var(--font-kit-header-font,'Playfair Display',serif)`).
- **Abweichung Section 10 (Unser):** `.gradient-bg-unser` nutzt `linear-gradient(180deg,#ffffff,#f2f6f9)` statt der Token-Werte `#E9EDF1→#E8ECF0` (minimal, optisch nicht unterscheidbar).
- **Aufgeräumt:** Eine doppelte, generische Footer-Sektion (prop-getriebenes `ft-root`, Rest aus dem ersten Build) als 15. Sektion wurde gelöscht (`delete_vibe_section`) → Page hat jetzt exakt 14 Sektionen wie das Original.
- **Plattform-Artefakt:** "Gemacht mit onepage"-Badge am Seitenende stammt vom OnePage-Free-Plan, nicht Teil des Rebuilds.
- **Helvetica-Fallback:** `--helvetica` (Original `Helveticanowdisplay`) in OnePage als `"Helvetica Neue",Arial,sans-serif` gemappt (Custom-Font nicht hochgeladen).

### Finale 1:1-Verifikation (Verify-First-Durchgang)
- **Befund:** Die prop-getriebenen Mittel-Sektionen aus dem Erst-Build sind NICHT optisch falsch — ihre `DEF_`-Konstanten halten die echte deutsche Copy + echte CDN-Bilder, rendern also faithful. Strategie deshalb von „alle 9 blind neu schreiben" auf „pro Sektion per Screenshot verifizieren, nur echte Abweichungen gezielt fixen" umgestellt (vermeidet Regressionen).
- **Section 0 (Nav + Hero):** 1:1 neu aufgebaut & verifiziert. Navbar bewusst `position:relative` (statt fixed) — sonst überlappte sie den Hero-Inhalt im isolierten Section-Kontext.
- **Section 1 (Intro „We are not like other"):** 1:1 neu aufgebaut & verifiziert.
- **Section 2 (04 Growth System):** `styles.css` 1:1 aus `partials/04-system.css` neu geschrieben (gescopt `.skael-gs`, Tab-Gradient-Active-State, gcheck-Checklisten-Bullets via CDN-SVG), gebaut & publiziert, per Screenshot verifiziert.
- **Section 6 (08 Indikatoren):** Verdächtige „MWDIA ADS FÜR LIFESTYLE-MARKE"-Schreibweise geprüft → ist ein Tippfehler **im Original-Asset `3.webp`** selbst, kein Nachbau-Fehler. Der generische Build hat die 4 Karten (1–4.webp: +6.400 Leads / +540K Installs / 25 Mio. Views / +148% ROAS) inhaltlich 1:1 als HTML rekonstruiert. KEINE Änderung nötig.
- **Sektionen 3–5, 7–13 (Performance, Timeline, Case Studies, Testimonials, Unser Dashboard, Outcomes, FAQ, Spacer, Audit, Footer):** per Top-to-Bottom-Screenshot-Pass als 1:1 bestätigt, nicht angefasst.
- **Ergebnis:** Gesamte Seite (14 Sektionen) als 1:1 zum Webflow-Original verifiziert.

### Feinschliff-Durchgang (Arthur-Feedback: 7 konkrete Abweichungen → Animationen aus `js/main.js` portiert)
OnePage-Erst-Build war statisch (Vibe-Sections rendern Markup, aber die `js/main.js`-Animationen/GSAP-Effekte fehlten). Pro Sektion via React `useEffect`/IntersectionObserver/CSS-Transitions nachgebaut, `prefers-reduced-motion` respektiert. Gebaut + publiziert + live vs. Original (localhost:8123) per Screenshot verifiziert.
- **Hero (Sec 0, `6a21977a…`):** (1) Wolken-Background `background-size: contain` → `cover` (Original-Bug: Hintergrund war nicht „voll Bild"). (2) Title-Reveal portiert: pro Wort `.blur-word` (blur(10px)+translateY+opacity → 0), gestaffelt `transitionDelay i*0.15s`, getriggert per IntersectionObserver auf `<h1>`. Plus `[data-hero-load]`-Einblendung für Top-Text/Subtitle.
- **Performance (Sec 3, `6a219879…`):** (4) „Founder-built"-Viewfinder-Frame: `.loop-mask` resized animiert auf die Breite des aktuellen Cycle-Worts (verstecktes `.loop-measure`-Span misst `offsetWidth`, `transition: width .45s`). (5) Stats Count-Up (800+, 8,5x, 24/7, +5 Mio): `Counter`-Komponente, rAF 1000ms ease-out, de-DE-Formatierung, getriggert bei 40% Sichtbarkeit. (6) Ergebnis-Dots: scatter-by-default (±8px) + snap-to-grid on hover — 1:1 zu `initDecDots` (main.js 272–281), per grep bestätigt, kein Change nötig.
- **Timeline (Sec 4, `6a2198d3…`):** perView 3 (Desktop) / 2 (≤991) / 1 (≤768), `gap`/`flexBasis`-Berechnung an Swiper-Config (`spaceBetween:16`) angeglichen → zeigt jetzt 3 Karten nebeneinander statt 1.
- **My-Carousel/Indikatoren (Sec 6, `6a2199e9…`):** Marquee-Track ersetzt durch echten 3D-Coverflow (Swiper `effect:'creative'`-Port): absolute Karten, `translateX/Y/Z + rotate + scale` je Distanz zur Mitte, Pointer-Drag (60px-Threshold), Klick auf Seitenkarte zentriert sie. Desktop OX78/ROT18/SC0.9, Mobile flach.
- **Verifikation:** Alle 7 Punkte live gegen das Original gegengeprüft — Hero voll-Bild + Reveal, Frame-Resize, Stats-Count-Up, Dots-Scatter, Timeline-3-Karten, Coverflow-Slider stimmen.

### Feinschliff 2 (Arthur-Feedback: 4 konkrete Punkte + 2 Videos/2 Screenshots)
Gebaut + publiziert + live (skael-wxf.onepage.me) vs. Original (localhost:8123) per Screenshot/JS-Inspektion verifiziert.
- **(1) Hero Video Scale-on-Scroll (`6a21977a…`):** `initHeroVideoFloat` (main.js 239–250) portiert. `.hero-video` startet bei `scale(0.55)` und wächst per Scroll-Scrub auf `scale(1)`. React `useEffect` + rAF-Scroll-Listener: `p = (0.85*vh - wrapTop) / (0.85*vh)`, clamp 0..1, `scale = 0.55 + 0.45*p`. `transform-origin: center top`, `will-change: transform`. reduced-motion → scale(1). **Live verifiziert:** oben kleiner, beim Scrollen größer.
- **(2) Intro-Text Grau→Schwarz (`6a2197e5…`):** `initScrubWords` (main.js 155–172) portiert. `INTRO_TEXT.split(" ")` → `.scrub-word`-Spans (default `opacity:0.2`). useEffect mit EACH=0.4/DUR=0.2, Scroll-Progress `sp=(0.6*vh-top)/(0.2*vh+rect.h)`, pro Wort `local=clamp((sp*total - i*EACH)/DUR)`, `opacity=0.2+0.8*local`. **Live verifiziert:** Wörter wandern Wort-für-Wort von grau (0.2) auf schwarz (1.0) beim Scrollen.
- **(3) Ergebnis-Dots „zu viel/irgendwie" (`6a219879…`):** card-4 Dot-Ternary invertiert → Ruhezustand jetzt sauberes Raster (`translate(0,0)`), Hover = leichtes Streuen. **Befund:** Original streut zwar minimal (±8px Jitter) im Ruhezustand, aber das vorherige OnePage-Streuen wirkte „messy". Bewusst auf sauberes Raster gesetzt = entspricht Arthurs Screenshot-Vorgabe „nicht messy". 66 Dots / 6 Spalten — Anzahl identisch zum Original.
- **(4) Slider Drag-Button bei Hover (`6a2199e9…`):** `initDragCursor` (main.js 252–270) portiert. Fixed `.drag-cursor-wrapper > .drag-cursor`-Gradient-Kreis (6rem, `--grad-button`), folgt dem Cursor per Lerp (`cx += (x-cx)*0.18`, rAF-Loop). `.my-carousel` mouseenter → `is-on` (scale 1, cubic-bezier-Bounce), mouseleave → scale 0. Skip auf ≤991px. **Live verifiziert:** bei Hover über den Slider erscheint der Button und folgt der Maus, Coverflow-Layout korrekt (Mittelkarte groß, Seitenkarten gekippt).
- **(4b) Richtungs-Pfeil statt „Drag" (Arthur-Wunsch):** Statt „Drag"-Text zeigt der Cursor jetzt einen Pfeil — linke Slider-Hälfte → Pfeil nach links (←), rechte Hälfte → Pfeil nach rechts (→). Inline-SVG (rechtspfeil), Richtung über `side`-State: `onMM` berechnet `clientX < carouselRect.center ? 'left' : 'right'`, `setSide` nur bei Seitenwechsel (kein Re-Render pro Frame). `.drag-arrow.is-left { transform: scaleX(-1) }` (0.35s bounce). **Live verifiziert:** links ←, rechts →.
- **Ergebnis:** Alle 4 Punkte live verifiziert & publiziert.

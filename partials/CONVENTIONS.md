# Build-Konventionen für Section-Partials (Skael Rebuild)

Du baust EINEN sauberen, handgeschriebenen 1:1-Nachbau einzelner Sections einer Webflow-Export-Landingpage.

## Quellen (READ-ONLY)
- Markup-Quelle: `/Users/arthurgrabowski/Claude CoWork/webflow-export/0212-version.html`
- CSS-Werte exakt holen mit den Tools (NICHT schätzen):
  - Nicht-responsive Regeln: `cd /Users/arthurgrabowski/Claude CoWork/skael-rebuild/tools && python3 cssgrep.py <class1> <class2> ...`
  - Responsive Overrides (991/767/479): `python3 mq.py <class1> <class2> ...`
- Inline-`<style>`/Gradient-Embeds stehen im HTML L300–559 (Gradients, dec-dot, Marquees).

## Output (NUR diese zwei Dateien schreiben)
- `skael-rebuild/partials/<NN>-<name>.html` — der Section-HTML-Block (nur die `<section>…</section>`, kein `<html>/<head>`).
- `skael-rebuild/partials/<NN>-<name>.css` — die zugehörigen CSS-Regeln (inkl. `@media`-Overrides am Dateiende).

## Regeln
1. **Klassennamen 1:1 aus dem Export übernehmen** (z.B. `.text-size-56-h2`, `.section`, `.container-l`). Diese existieren teils schon in base.css/sections.css — NICHT neu definieren, nur section-spezifische Klassen ins CSS schreiben.
2. **Keine Webflow-Runtime-Klassen** im HTML: entferne `w-nav, w-tab, w-tabs, w-container, w-inline-block, w-embed, w-dyn-*, w--current` etc. Ersetze durch semantische Struktur + data-Hooks (s.u.).
3. **Keine** `data-w-id`, keine Inline-Webflow-Transform-Styles, keine Tracking-Attribute (`tc-*`, `data-optibase-*`, `data-fast-goal`).
4. **Tokens nutzen** (sind global definiert): Farben `var(--black)/--white/--grey-text/--blue/--blue-gray/--section-dark/--grey-background`, Fonts `var(--helvetica)/--font-mono/--fontjetbrains-mono/--font-button/--ivy/--font-primary`, Gradients `var(--grad-button)/--grad-card-1/--grad-card-2/--grad-outcome-icon/--grad-faq/--grad-bg-01/--grad-bg-unser/--grad-audit/--grad-clouds`, Shadows `var(--shadow-card)/--shadow-card-lg/--shadow-outcome/--shadow-glass/--shadow-dot`.
5. **rem-Werte exakt** aus dem Export übernehmen (fluide Root ist schon gesetzt). px wo der Export px nutzt.
6. **Bilder**: `src="images/<datei>"` (Ordner existiert, alle Assets vorhanden). `srcset` aus dem Export rekonstruieren wenn vorhanden. `alt` sinnvoll (deutsch), dekorative Bilder `alt=""`.
7. **Semantik/A11y**: `<section>`, Headings korrekt (h2/h3), `<button>` für Klickbares, `aria-*` wo sinnvoll.

## Animation-Hooks (KEINE eigene JS schreiben — main.js existiert schon und sucht diese Hooks)
- Scroll-Reveal (Standard-Einblendung): `data-reveal` auf das einzublendende Element.
- scrub-each-word-Effekt: `data-scrub-words data-text-split` auf den `<p>`.
- Tabs: Wrapper `data-tabs`; Tab-Buttons `data-tab-link`; Panes `data-tab-pane`. (Reihenfolge der Links = Reihenfolge der Panes.)
- Accordion (FAQ): je Item `data-accordion-item`, darin Button `data-accordion-trigger` + Content-Container `data-accordion-content` (CSS: `max-height:0; overflow:hidden; transition:max-height .4s ease`). Pfeil-Element Klasse so dass `.is-open` es rotiert.
- Counter: `data-count="1234.5"` (Punkt als Dezimaltrenner, JS lokalisiert zu DE-Komma).
- Swiper Timeline: Root `<div class="swiper timeline">` mit `.swiper-wrapper`/`.swiper-slide`; Buttons `.timeline-prev`/`.timeline-next`.
- Swiper Testimonials: `<div class="swiper testimonials-slider">` + Pagination-Container `<div class="swiper-t-pagination">`.
- My-Carousel (creative effect): `<div class="my-carousel"><div class="my-carousel__swiper swiper">…</div></div>` (Drag-Cursor reagiert auf `.my-carousel`).

## Stil
- CSS kompakt, gruppiert, kurze Kommentare nur wo nötig. Keine Erklär-Prosa.
- Am Ende der CSS-Datei die `@media screen and (max-width:991px|767px|479px)`-Blöcke.

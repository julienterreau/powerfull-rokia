const GLOBE_SRC = "https://mapmyvisitors.com/globe.js?d=kkHsonnvHliU_kSadB8805CUdBFlvuRMtFGd8e0lIEU";

/**
 * MapMyVisitors globe.
 * - The <script> must be in the server HTML: the widget waits for the window `load` event before
 *   revealing itself, so injecting it after hydration left it hidden forever.
 * - It finds itself by the `mmvst_globe` id and draws right after it, sized to its parent.
 * - Passed as raw HTML so React never hydrates (and wipes) the nodes the widget adds.
 */
const GLOBE_HTML = `<script id="mmvst_globe" type="text/javascript" src="${GLOBE_SRC}"></script>`;

export function VisitorMap() {
  return (
    <section className="visitor-map" aria-label="Carte des visiteurs">
      <div className="c">
        <div className="visitor-globe" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: GLOBE_HTML }} />
      </div>
    </section>
  );
}

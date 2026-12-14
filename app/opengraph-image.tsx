import { ImageResponse } from "next/og";

export const alt = "interior.dev";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MARK = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="2 2 96 96" fill="none" color="#ededed"><defs><linearGradient id="ot" gradientUnits="userSpaceOnUse" x1="0" y1="38" x2="0" y2="12"><stop stop-color="#5c5c5c"/><stop offset="1" stop-color="#121212"/></linearGradient><linearGradient id="or" gradientUnits="userSpaceOnUse" x1="62" y1="0" x2="88" y2="0"><stop stop-color="#333333"/><stop offset="1" stop-color="#0d0d0d"/></linearGradient><linearGradient id="ol" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="34" y2="0"><stop stop-color="#808080"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient><linearGradient id="ow" gradientUnits="userSpaceOnUse" x1="0" y1="38" x2="0" y2="66"><stop stop-color="#212121"/><stop offset="1" stop-color="#0d0d0d"/></linearGradient><linearGradient id="of" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="66"><stop stop-color="#333333"/><stop offset="1" stop-color="#0a0a0a"/></linearGradient><linearGradient id="ob" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="66"><stop stop-color="#f2f2f2"/><stop offset="1" stop-color="#383838"/></linearGradient><linearGradient id="od" gradientUnits="userSpaceOnUse" x1="14" y1="82" x2="84" y2="18"><stop stop-color="#fff"/><stop offset="1" stop-color="#6b6b6b"/></linearGradient><clipPath id="oh"><path d="M13.27 43.27L39.27 17.27A18 18 0 0 1 52 12H70A18 18 0 0 1 88 30V48A18 18 0 0 1 82.73 60.73L56.73 86.73Z"/></clipPath><linearGradient id="ou" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="66"><stop stop-color="#fff"/><stop offset="1" stop-color="#4c4c4c"/></linearGradient><clipPath id="ok"><rect x="13.25" y="43.25" width="43.5" height="43.5" rx="12.75"/></clipPath><mask id="om" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#000"/><g clip-path="url(#oh)"><path d="M8 38H62L88 12H34Z" fill="url(#ot)"/><path d="M62 38L88 12V66L62 92Z" fill="url(#or)"/></g><g clip-path="url(#ok)"><rect x="34" y="38" width="28" height="28" fill="url(#ow)"/><path d="M8 38L34 12V66L8 92Z" fill="url(#ol)"/><path d="M8 92H62L88 66H34Z" fill="url(#of)"/><path d="M10.85 92L14.15 92L39.08 66L37.92 66ZM19.85 92L23.15 92L48.08 66L46.92 66ZM37.85 92L41.15 92L66.08 66L64.92 66ZM46.85 92L50.15 92L75.08 66L73.92 66ZM55.85 92L59.15 92L84.08 66L82.92 66Z" fill="url(#ob)"/><path d="M34 12V66H88M8 92L34 66" stroke="#808080" stroke-width="0.8"/></g><path d="M12.77 43.77L39.27 17.27A18 18 0 0 1 52 12H70A18 18 0 0 1 88 30V48A18 18 0 0 1 82.73 60.73L56.23 87.23M56.23 43.77L82.73 17.27" stroke="url(#od)" stroke-width="10.5" stroke-linejoin="round"/><path d="M26 38H44A18 18 0 0 1 62 56V74A18 18 0 0 1 44 92H26A18 18 0 0 1 8 74V56A18 18 0 0 1 26 38Z" stroke="#fff" stroke-width="10.5"/></mask><mask id="on" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="url(#ou)"/></mask></defs><rect width="100" height="100" fill="#ededed" mask="url(#om)"/><g clip-path="url(#ok)"><path d="M28.85 92L32.15 92L57.08 66L55.92 66Z" style="fill:#0f6fff" mask="url(#on)"/></g></svg>',
)}`;

/* the hero's floor: planks running away to a point behind the mark, one of them the accent, dissolving upward into black */
const VANISH = "600,120";
const PLANK = 210;
const SEAMS = Array.from({ length: 41 }, (_, i) => 685 + (i - 20) * PLANK);
const FLOOR = `data:image/svg+xml;utf8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
    '<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="0.58" stop-color="#000"/><stop offset="0.7" stop-color="#000" stop-opacity="0.88"/><stop offset="0.85" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>',
    '<rect width="1200" height="630" fill="#000"/>',
    `<polygon points="${VANISH} -6000,630 7200,630" fill="#0c0c0c"/>`,
    `<polygon points="${VANISH} 895,630 1105,630" fill="#0f6fff"/>`,
    ...SEAMS.map((x) => `<polygon points="${VANISH} ${x},630 ${x + 3},630" fill="#333333"/>`),
    '<rect width="1200" height="630" fill="url(#f)"/>',
    "</svg>",
  ].join(""),
)}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#000000" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FLOOR} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 70 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK} width={300} height={300} alt="" />
        </div>
      </div>
    ),
    size,
  );
}

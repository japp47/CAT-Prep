/**
 * Turns a response sheet's HTML into lines of text and images, in order, without a DOM (A213): Vitest runs in node,
 * and the sheet's markup never enters the page, so its scripts never run. Scripts, styles, comments and the <head>
 * are dropped first. A line ends at every block tag (div, td, tr, p, br…), so a label cell and its value cell come
 * out as two lines. Each line and image carries the answer mark of the table cell it sat in: TCS iON sheets mark
 * the right option's cell `rightAns` and wrong ones `wrngAns`, with a tick.png or cross.png inside (A208, A211).
 */

export type Mark = "right" | "wrong" | null;

export type Tok =
  | { k: "panel" }
  | { k: "text"; s: string; mark: Mark }
  | { k: "img"; src: string; mark: Mark; sign: "tick" | "cross" | null };

const BLOCK = new Set([
  "div", "td", "th", "tr", "table", "tbody", "thead", "tfoot", "p", "br", "hr", "li", "ul", "ol", "dl", "dt", "dd",
  "h1", "h2", "h3", "h4", "h5", "h6", "center", "section", "article", "header", "footer", "form", "pre", "blockquote",
]);

const NAMED: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  ndash: "–", mdash: "—", hellip: "…", times: "×", divide: "÷", minus: "−", plusmn: "±", deg: "°", le: "≤", ge: "≥",
  ne: "≠", radic: "√", pi: "π", sup2: "²", sup3: "³", frac12: "½", frac14: "¼", frac34: "¾", rarr: "→", larr: "←",
  middot: "·", bull: "•", prime: "′", infin: "∞", alpha: "α", beta: "β", theta: "θ", ensp: " ", emsp: " ", thinsp: " ",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (m, e: string) => {
    if (e[0] === "#") {
      const cp = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(cp) && cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

function attr(attrs: string, name: string): string | null {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(attrs);
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? "") : null;
}

function cellMark(cls: string | null): Mark {
  if (!cls) return null;
  if (/\b(rightAns|right-ans|correctAns|correct-ans)\b/i.test(cls)) return "right";
  if (/\b(wrngAns|wrongAns|wrong-ans)\b/i.test(cls)) return "wrong";
  return null;
}

/** tick.png marks the right option, cross.png a wrong one. */
export function imageSign(src: string): "tick" | "cross" | null {
  const base = src.split(/[?#]/)[0].split("/").pop() ?? "";
  if (/tick/i.test(base) || /^(right|correct)[._-]/i.test(base)) return "tick";
  if (/cross/i.test(base) || /^(wrong|wrng)[._-]/i.test(base)) return "cross";
  return null;
}

export function tokenize(html: string): Tok[] {
  const src = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<head\b[\s\S]*?<\/head\s*>/gi, "")
    .replace(/<(script|style|noscript|template|svg|title)\b[\s\S]*?<\/\1\s*>/gi, "");
  const out: Tok[] = [];
  const marks: Mark[] = [];
  const cur = (): Mark => (marks.length ? marks[marks.length - 1] : null);
  let line = "";
  let lineMark: Mark = null;
  const flush = () => {
    const s = line.replace(/\s+/g, " ").trim();
    if (s) out.push({ k: "text", s, mark: lineMark });
    line = "";
  };
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m[2] === undefined) {
      const t = m[4] ?? "<";
      if (!line.trim()) lineMark = cur();
      line += decodeEntities(t);
      continue;
    }
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    const attrs = m[3] ?? "";
    if (tag === "img") {
      flush();
      const s = attr(attrs, "src");
      if (s) out.push({ k: "img", src: s, mark: cur(), sign: imageSign(s) });
      continue;
    }
    if (BLOCK.has(tag)) flush();
    if (tag === "td" || tag === "th") {
      if (closing) marks.pop();
      else if (!/\/\s*$/.test(attrs)) marks.push(cellMark(attr(attrs, "class")) ?? cur());
    }
    if (!closing && tag === "div" && /\bquestion-pnl\b/i.test(attr(attrs, "class") ?? "")) out.push({ k: "panel" });
  }
  flush();
  return out;
}

/** A PDF's text (from `practice/pdfText.ts`) as tokens: one per line, with no marks (a PDF loses them, A208). */
export function textTokens(text: string): Tok[] {
  return text.split(/\r?\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean).map((s) => ({ k: "text", s, mark: null }));
}

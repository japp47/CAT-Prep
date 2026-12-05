/**
 * Reads a page saved as .mhtml (Chrome on Android: ⋮ → Download page; desktop: Save as "Webpage, single file"). An
 * MHTML file is a MIME multipart message: the page as quoted-printable HTML, then each image as base64, each part
 * named by its original address (Content-Location). Pure string work, so it runs in tests and in the browser.
 *
 * `base` is the page's own address, which holds the application number: it is kept in memory only, to find the
 * question images for the re-solve, and never goes into a `Sheet` (D124).
 */

export interface MhtmlPart {
  type: string;
  location: string | null;
  body: Uint8Array;
}

export interface Mhtml {
  html: string;
  base: string | null;
  parts: MhtmlPart[];
}

export function isMhtml(text: string): boolean {
  const head = text.slice(0, 4000);
  return /^MIME-Version:/im.test(head) && /multipart\/related/i.test(head);
}

function headers(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) out[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return out;
}

export function decodeQuotedPrintable(s: string): Uint8Array {
  const text = s.replace(/=\r?\n/g, "");
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 61 /* = */ && /^[0-9A-Fa-f]{2}$/.test(text.slice(i + 1, i + 3))) {
      out.push(parseInt(text.slice(i + 1, i + 3), 16));
      i += 2;
    } else if (c < 128) out.push(c);
    else out.push(...new TextEncoder().encode(text[i]));
  }
  return new Uint8Array(out);
}

function decodeBase64(s: string): Uint8Array {
  const bin = atob(s.replace(/[^A-Za-z0-9+/=]/g, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeText(bytes: Uint8Array, charset: string): string {
  try {
    return new TextDecoder(charset || "utf-8").decode(bytes);
  } catch {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

/** The page's HTML and its parts, or null when the text is not a multipart MHTML file with an HTML part. */
export function readMhtml(text: string): Mhtml | null {
  const top = text.split(/\r?\n\r?\n/, 1)[0];
  const boundary = /boundary\s*=\s*"?([^";\r\n]+)"?/i.exec(top.replace(/\r?\n[ \t]+/g, " "))?.[1];
  if (!boundary) return null;
  const parts: MhtmlPart[] = [];
  let html: string | null = null;
  let base: string | null = null;
  for (const chunk of text.split("--" + boundary).slice(1)) {
    if (/^--/.test(chunk)) break;
    const body = chunk.replace(/^\r?\n/, "");
    const split = /\r?\n\r?\n/.exec(body);
    if (!split) continue;
    const h = headers(body.slice(0, split.index));
    // The line break before a boundary belongs to the boundary (RFC 2046); blank lines after the page are not the page.
    const raw = body.slice(split.index + split[0].length).replace(/(\r?\n)+$/, "");
    const enc = (h["content-transfer-encoding"] ?? "").toLowerCase();
    const bytes = enc === "base64" ? decodeBase64(raw) : enc === "quoted-printable" ? decodeQuotedPrintable(raw) : new TextEncoder().encode(raw);
    const type = (h["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    const location = h["content-location"] ?? null;
    if (html === null && type === "text/html") {
      const charset = /charset\s*=\s*"?([^";\s]+)"?/i.exec(h["content-type"] ?? "")?.[1] ?? "utf-8";
      html = decodeText(bytes, charset);
      base = location;
    } else parts.push({ type, location, body: bytes });
  }
  return html === null ? null : { html, base, parts };
}

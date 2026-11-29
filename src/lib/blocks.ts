import { parse, type HTMLElement } from "node-html-parser";

/** A read-aloud unit: one paragraph or poetry line. `text` is what the device speaks; `heading` is a section title shown (and read) just before it. */
export type Block = { html: string; text: string; heading?: string };

const BLOCK_SELECTOR = "p, .p, .m, .pi, .pi1, .q, .q1, .q2, .q3, .li, .li1, .li2, .d, .b";
// Verse numbers and notes: shown small on screen, skipped by read-aloud. YouVersion labels verse numbers .yv-vlbl.
const STRIP_SELECTOR = "sup, .yv-vlbl, .verse-num, .v, .label, .note, .yv-n, .f, .x, .r";
// Section headings (USFM styles s, ms, mr, sp…, or plain h1–h6). Requested with include_headings=true.
const HEADING_CLASSES = new Set(["s", "s1", "s2", "s3", "s4", "ms", "ms1", "ms2", "ms3", "mr", "sp", "qa", "sr", "heading", "yv-h"]);
const BLOCK_CLASSES = new Set(["p", "m", "pi", "pi1", "q", "q1", "q2", "q3", "li", "li1", "li2", "d", "b"]);
const classes = (el: HTMLElement) => (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
const isHeading = (el: HTMLElement) => /^h[1-6]$/i.test(el.tagName) || classes(el).some((c) => HEADING_CLASSES.has(c));
const isBlock = (el: HTMLElement) => el.tagName?.toLowerCase() === "p" || classes(el).some((c) => BLOCK_CLASSES.has(c));
const cleanText = (el: HTMLElement) => {
  const clone = parse(el.toString());
  clone.querySelectorAll(STRIP_SELECTOR).forEach((n) => n.remove());
  return clone.text.replace(/\s+/g, " ").trim();
};

/** Splits passage markup into paragraphs / poetry lines for read-aloud and the tracker. */
export function toBlocks(html: string): Block[] {
  if (!/<(p|div|span|br|sup|h[1-6])\b/i.test(html)) return textToBlocks(html);
  const root = parse(html);
  // Walk in document order: headings are remembered and attached to the next paragraph.
  const items: { kind: "heading" | "block"; el: HTMLElement }[] = [];
  const walk = (node: HTMLElement) => {
    for (const child of node.childNodes) {
      if (!(child instanceof Object) || (child as HTMLElement).nodeType !== 1) continue;
      const el = child as HTMLElement;
      if (isHeading(el)) { if (cleanText(el)) items.push({ kind: "heading", el }); continue; }
      if (isBlock(el) && !el.querySelector(BLOCK_SELECTOR)) { if (el.text.trim()) items.push({ kind: "block", el }); continue; }
      walk(el);
    }
  };
  walk(root);
  if (!items.some((i) => i.kind === "block")) {
    return [{ html: root.toString(), text: cleanText(root) }].filter((b) => b.text);
  }
  const out: Block[] = [];
  let pending: string[] = [];
  for (const { kind, el } of items) {
    if (kind === "heading") { pending.push(cleanText(el)); continue; }
    const block: Block = { html: el.innerHTML, text: cleanText(el) };
    if (pending.length) { block.heading = pending.join(" · "); pending = []; }
    if (block.text) out.push(block);
  }
  return out;
}

const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Plain-text passages (YouVersion's default) have no paragraph markup. Use line breaks when present;
 * otherwise group sentences into short blocks (about 3 sentences / 450 characters) so read-aloud and the
 * tracker move in comfortable steps.
 */
export function textToBlocks(text: string): Block[] {
  const clean = text.replace(/\r/g, "").trim();
  if (!clean) return [];
  const lines = clean.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const units = lines.length > 1 ? lines : (clean.match(/[^.!?]+[.!?]+["'”’)\]]*\s*|[^.!?]+$/g) ?? [clean]).map((x) => x.trim()).filter(Boolean);
  if (lines.length > 1) return units.map((u) => ({ html: escapeHtml(u), text: u }));
  const blocks: string[] = [];
  let cur: string[] = [];
  for (const sentence of units) {
    cur.push(sentence);
    const joined = cur.join(" ");
    if (cur.length >= 3 || joined.length >= 450) { blocks.push(joined); cur = []; }
  }
  if (cur.length) blocks.push(cur.join(" "));
  return blocks.map((b) => ({ html: escapeHtml(b), text: b }));
}

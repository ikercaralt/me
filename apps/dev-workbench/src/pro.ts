import { base64ToUtf8, countNodes } from "./utils";
function mergeTypes(values: unknown[], indent: number): { ts: string; zod: string } {
  if (values.length === 0) return { ts: "unknown", zod: "z.unknown()" };
  const hasNull = values.some((v) => v === null);
  const nn = values.filter((v) => v !== null);
  if (nn.length === 0) return { ts: "null", zod: "z.null()" };
  const prims = new Set<string>(); const objs: Record<string, unknown>[] = []; const arrs: unknown[][] = [];
  for (const v of nn) { if (Array.isArray(v)) arrs.push(v); else if (typeof v === "object") objs.push(v as Record<string, unknown>); else prims.add(typeof v); }
  const tp: string[] = []; const zp: string[] = [];
  for (const p of Array.from(prims).sort()) { if (p === "string") { tp.push("string"); zp.push("z.string()"); } else if (p === "number") { tp.push("number"); zp.push("z.number()"); } else if (p === "boolean") { tp.push("boolean"); zp.push("z.boolean()"); } }
  if (arrs.length > 0) { const inner = mergeTypes(arrs.flat(), indent); tp.push((inner.ts.includes(" | ") ? "(" + inner.ts + ")" : inner.ts) + "[]"); zp.push("z.array(" + inner.zod + ")"); }
  if (objs.length > 0) {
    const keys = Array.from(new Set(objs.flatMap((o) => Object.keys(o))));
    if (!keys.length) { tp.push("Record<string, unknown>"); zp.push("z.record(z.unknown())"); }
    else {
      const pad = "  ".repeat(indent + 1); const close = "  ".repeat(indent); const tl: string[] = []; const zl: string[] = [];
      for (const k of keys) {
        const pres = objs.filter((o) => Object.prototype.hasOwnProperty.call(o, k));
        const opt = pres.length < objs.length;
        const sub = mergeTypes(pres.map((o) => o[k]), indent + 1);
        const sk = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        tl.push(pad + sk + (opt ? "?" : "") + ": " + sub.ts + ";");
        zl.push(pad + sk + ": " + sub.zod + (opt ? ".optional()" : "") + ",");
      }
      tp.push("{\n" + tl.join("\n") + "\n" + close + "}"); zp.push("z.object({\n" + zl.join("\n") + "\n" + close + "})");
    }
  }
  let ts = tp.length === 1 ? tp[0] : tp.join(" | ");
  let zod = zp.length === 1 ? zp[0] : "z.union([" + zp.join(", ") + "])";
  if (hasNull) { ts += " | null"; zod += ".nullable()"; }
  return { ts, zod };
}
export function generateSchemas(parsed: unknown): { ts: string; zod: string } {
  const r = mergeTypes([parsed], 0);
  return { ts: Array.isArray(parsed) ? "export type Root = " + r.ts + ";" : "export interface Root " + r.ts, zod: "import { z } from \"zod\";\n\nexport const RootSchema = " + r.zod + ";\nexport type Root = z.infer<typeof RootSchema>;" };
}
export function hexToUtf8(raw: string): string {
  const clean = raw.trim().replace(/0x/gi, "").replace(/[\s:_-]+/g, "");
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) throw new Error("Hex invÃ¡lido");
  const b = new Uint8Array(clean.length / 2); for (let i = 0; i < clean.length; i += 2) b[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  return new TextDecoder().decode(b);
}
export interface DetectionItem { kind: string; conf: string; summary: string; output: string; warning?: string; }
export function detectFormats(rawInput: string): DetectionItem[] {
  const raw = rawInput.trim(); if (!raw) return []; const hits: DetectionItem[] = [];
  const dtf = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "medium" });
  const jwt = raw.split(".");
  if (jwt.length === 3 && jwt[0].length > 4 && jwt.every((p) => /^[A-Za-z0-9_-]*$/.test(p))) {
    try {
      const h = JSON.parse(base64ToUtf8(jwt[0].replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>;
      const p = JSON.parse(base64ToUtf8(jwt[1].replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>;
      const exp = typeof p.exp === "number" ? (p.exp * 1000 < Date.now() ? " [EXPIRADO]" : " [VIGENTE]") : "";
      hits.push({ kind: "JWT", conf: "99%", summary: "alg=" + String(h.alg || "?") + exp, output: JSON.stringify({ header: h, payload: p }, null, 2), warning: h.alg === "none" ? "JWT sin firma (alg: none)" : undefined });
    } catch { /* skip */ }
  }
  if ((raw.startsWith("{") && raw.endsWith("}")) || (raw.startsWith("[") && raw.endsWith("]"))) {
    try { const parsed = JSON.parse(raw) as unknown; hits.push({ kind: "JSON", conf: "98%", summary: countNodes(parsed) + " nodos", output: JSON.stringify(parsed, null, 2) }); } catch { /* skip */ }
  }
  if (/^\d{10}$/.test(raw) || /^\d{13}$/.test(raw)) {
    const d = new Date(raw.length === 10 ? Number(raw) * 1000 : Number(raw));
    if (Number.isFinite(d.getTime())) hits.push({ kind: "Timestamp", conf: "95%", summary: raw.length === 10 ? "Unix s" : "Unix ms", output: "ISO: " + d.toISOString() + "\nLocal: " + dtf.format(d) });
  }
  if (/^(?:0x)?[0-9a-fA-F\s:_-]+$/.test(raw)) {
    try { const s = hexToUtf8(raw); if (s && !/[\x00-\x08\x0E-\x1F]/.test(s)) hits.push({ kind: "Hex", conf: "82%", summary: s.length + " chars UTF-8", output: s }); } catch { /* skip */ }
  }
  if (raw.length >= 4 && /^[A-Za-z0-9+/=_-]+$/.test(raw) && !raw.includes(".")) {
    try { const s = base64ToUtf8(raw.replace(/-/g, "+").replace(/_/g, "/")); if (s && !/[\x00-\x08\x0E-\x1F]/.test(s)) hits.push({ kind: "Base64", conf: "78%", summary: "UTF-8 vÃ¡lido", output: s }); } catch { /* skip */ }
  }
  if (/%[0-9A-Fa-f]{2}/.test(raw)) {
    try { hits.push({ kind: "URL Encoded", conf: "90%", summary: "Decodificado", output: decodeURIComponent(raw) }); } catch { /* skip */ }
  }
  return hits;
}
export function analyzeRedos(pattern: string): { risk: "low" | "medium" | "high"; reason: string } {
  if (/\([^)]*[+*][^)]*\)[+*]/.test(pattern) || /\([^)]*\|[^)]*\)[+*]+/.test(pattern)) return { risk: "high", reason: "Cuantificadores anidados: alto riesgo de ReDoS." };
  if (/(\.\*){2,}|(\.\+){2,}/.test(pattern)) return { risk: "medium", reason: "Comodines repetidos: posible coste cuadrÃ¡tico." };
  return { risk: "low", reason: "Sin patrones de backtracking exponencial." };
}
export function apcaLc(txt: [number, number, number], bg: [number, number, number]): number {
  const y = (c: [number, number, number]) => 0.2126729 * Math.pow(c[0] / 255, 2.4) + 0.7151522 * Math.pow(c[1] / 255, 2.4) + 0.072175 * Math.pow(c[2] / 255, 2.4);
  let yt = y(txt); let yb = y(bg);
  if (yt <= 0.022) yt += Math.pow(0.022 - yt, 1.414);
  if (yb <= 0.022) yb += Math.pow(0.022 - yb, 1.414);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) { const s = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; }
  const s = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100;
}
export function apcaGrade(lc: number): string {
  const a = Math.abs(lc);
  if (a >= 90) return "Lc>=90 Cuerpo";
  if (a >= 75) return "Lc>=75 Texto 14px+";
  if (a >= 60) return "Lc>=60 UI/Grande";
  if (a >= 45) return "Lc>=45 Titulares";
  return "FAIL";
}

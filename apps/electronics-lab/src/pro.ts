export const E12 = [1.0,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2];
export const E24 = [1.0,1.1,1.2,1.3,1.5,1.6,1.8,2.0,2.2,2.4,2.7,3.0,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1];
export const E96 = [1.00,1.02,1.05,1.07,1.10,1.13,1.15,1.18,1.21,1.24,1.27,1.30,1.33,1.37,1.40,1.43,1.47,1.50,1.54,1.58,1.62,1.65,1.69,1.74,1.78,1.82,1.87,1.91,1.96,2.00,2.05,2.10,2.15,2.21,2.26,2.32,2.37,2.43,2.49,2.55,2.61,2.67,2.74,2.80,2.87,2.94,3.01,3.09,3.16,3.24,3.32,3.40,3.48,3.57,3.65,3.74,3.83,3.92,4.02,4.12,4.22,4.32,4.42,4.53,4.64,4.75,4.87,4.99,5.11,5.23,5.36,5.49,5.62,5.76,5.90,6.04,6.19,6.34,6.49,6.65,6.81,6.98,7.15,7.32,7.50,7.68,7.87,8.06,8.25,8.45,8.66,8.87,9.09,9.31,9.53,9.76];
export type ESeries = 'E12' | 'E24' | 'E96';
export const seriesArr = (s: ESeries) => (s === "E12" ? E12 : s === "E24" ? E24 : E96);
export function nextStd(ohms: number, s: ESeries): number {
  if (!Number.isFinite(ohms) || ohms <= 0) return 0;
  const exp = Math.floor(Math.log10(ohms) + 1e-12); const sc = ohms / Math.pow(10, exp);
  return (seriesArr(s).find((v) => v >= sc - 1e-12) ?? 10) * Math.pow(10, exp);
}
export function nearestStd(ohms: number, s: ESeries): number {
  if (!Number.isFinite(ohms) || ohms <= 0) return 0;
  const list = [...seriesArr(s), 10]; const exp = Math.floor(Math.log10(ohms) + 1e-12); const sc = ohms / Math.pow(10, exp);
  let best = list[0]; let diff = Math.abs(sc - best);
  for (const v of list) { const d = Math.abs(sc - v); if (d < diff) { best = v; diff = d; } }
  return best * Math.pow(10, exp);
}
export function thermalAlert(w: number): string {
  if (w <= 0.15) return "TÃ©rmico OK (<1/4W con derating)";
  if (w <= 0.25) return "PRECAUCIÃN: cerca de 1/4W â usar 1/2W";
  if (w <= 0.5) return "ALERTA: supera 1/4W â usar 1/2W o 1W";
  return "PELIGRO: supera 1/2W â usar >=1W";
}
export function downloadText(name: string, content: string, mime: string): void {
  const b = new Blob([content], { type: mime }); const u = URL.createObjectURL(b);
  const a = document.createElement("a"); a.href = u; a.download = name; a.click(); URL.revokeObjectURL(u);
}
export function buildBodeCsv(fc: number): { pts: string; csv: string } {
  const fMin = Math.max(0.1, fc / 100); const fMax = Math.max(10, fc * 100);
  const pts: string[] = []; const rows = ["freq_Hz,gain_dB,phase_deg"];
  for (let i = 0; i <= 100; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / 100); const r = fc > 0 ? f / fc : 0;
    const db = -10 * Math.log10(1 + r * r); const ph = (-Math.atan(r) * 180) / Math.PI;
    pts.push(((i / 100) * 360).toFixed(1) + "," + (10 + Math.min(90, Math.max(0, (-db / 40) * 90))).toFixed(1));
    rows.push(f.toFixed(2) + "," + db.toFixed(3) + "," + ph.toFixed(2));
  }
  return { pts: pts.join(" "), csv: rows.join("\n") };
}
export function buildWaveCsv(inPts: string, outPts: string): string {
  const iArr = inPts.split(" "); const oArr = outPts.split(" ");
  const rows = ["x_px,y_vin,y_vout"];
  for (let i = 0; i < iArr.length; i++) { const [x, yi] = (iArr[i] || "0,0").split(","); const [, yo] = (oArr[i] || "0,0").split(","); rows.push(x + "," + yi + "," + yo); }
  return rows.join("\n");
}

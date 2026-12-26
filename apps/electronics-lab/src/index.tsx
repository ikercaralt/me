import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { buildBodeCsv, buildWaveCsv, downloadText, nearestStd, nextStd, thermalAlert, type ESeries } from './pro';
import { BOOLEAN_LAWS, EMBEDDED_SNIPPETS, FORMULAS, LOGIC_GATES, RESISTOR_BANDS, SI_PREFIXES, type GateId } from './data';
import { copyText, formatSI, groupBinary, solveOhm, toTwosComplement } from './math';
import './styles.css';

type TabId = 'dc' | 'resistor' | 'ac' | 'digital' | 'logic' | 'embedded';
type OhmPair = 'VI' | 'VR' | 'VP' | 'IR' | 'IP' | 'RP';


const LAB_SAFETY = [
  'Corriente (A) se mide en SERIE; tensión (V) en PARALELO. Resistencia (Ω) siempre SIN alimentación.',
  'Conecta siempre GND común entre la fuente externa y Arduino/ESP32 para compartir referencia de 0V.',
  'En ESP32 el límite de entrada GPIO es 3.3V: usa divisor resistivo si mides señales de 5V.',
  'No alimentes motores ni relés directo desde un pin GPIO: usa transistor/MOSFET y diodo flyback.',
  'Revisa la polaridad de condensadores electrolíticos y LEDs antes de dar tensión.',
  'En filtros RC recuerda: τ = R·C (63.2% de carga) y 5τ ≈ 99.3% (régimen permanente).',
];

const DIGIT_BANDS = RESISTOR_BANDS.filter((b) => b.digit !== null);
const MULT_BANDS = RESISTOR_BANDS.filter((b) => b.mult !== null);
const TOL_BANDS = RESISTOR_BANDS.filter((b) => b.tol !== null);

const PAIR_LABELS: Record<OhmPair, [string, string]> = {
  VI: ['Tensión V (V)', 'Corriente I (A)'],
  VR: ['Tensión V (V)', 'Resistencia R (Ω)'],
  VP: ['Tensión V (V)', 'Potencia P (W)'],
  IR: ['Corriente I (A)', 'Resistencia R (Ω)'],
  IP: ['Corriente I (A)', 'Potencia P (W)'],
  RP: ['Resistencia R (Ω)', 'Potencia P (W)'],
};

export default function Web6Page() {
  const [tab, setTab] = useState<TabId>('dc');
  const [series, setSeries] = useState<ESeries>('E24');
  const [tolPct, setTolPct] = useState(5);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pair, setPair] = useState<OhmPair>('VR');
  const [ohmA, setOhmA] = useState(5);
  const [ohmB, setOhmB] = useState(220);

  const [vIn, setVIn] = useState(5);
  const [divR1, setDivR1] = useState(10000);
  const [divR2, setDivR2] = useState(10000);

  const [ledVs, setLedVs] = useState(5);
  const [ledVf, setLedVf] = useState(2.0);
  const [ledImA, setLedImA] = useState(15);

  const [resList, setResList] = useState<number[]>([1000, 2200, 4700]);
  const [newRes, setNewRes] = useState(1000);

  const [b1, setB1] = useState(4);
  const [b2, setB2] = useState(7);
  const [bm, setBm] = useState(100);
  const [bt, setBt] = useState('±5%');
  const [invOhms, setInvOhms] = useState(4700);

  const [rcR, setRcR] = useState(1000);
  const [rcCuF, setRcCuF] = useState(1);
  const [acFreq, setAcFreq] = useState(159);
  const [rlcLmH, setRlcLmH] = useState(10);

  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 1, 0, 1, 0]);
  const [c2Input, setC2Input] = useState(-42);
  const [c2Bits, setC2Bits] = useState<8 | 16>(8);

  const [gateId, setGateId] = useState<GateId>('NAND');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);
  const [faA, setFaA] = useState(1);
  const [faB, setFaB] = useState(1);
  const [faCin, setFaCin] = useState(0);

  const handleCopy = async (id: string, text: string) => {
    if (await copyText(text)) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    }
  };

  const tol = tolPct / 100;
const ohm = useMemo(() => solveOhm(pair, ohmA, ohmB), [ohmA, ohmB, pair]);
const divVMin = (divR1 * (1 + tol) + divR2 * (1 - tol)) > 0 ? (vIn * divR2 * (1 - tol)) / (divR1 * (1 + tol) + divR2 * (1 - tol)) : 0;
const divVMax = (divR1 * (1 - tol) + divR2 * (1 + tol)) > 0 ? (vIn * divR2 * (1 + tol)) / (divR1 * (1 - tol) + divR2 * (1 + tol)) : 0;
const divIMax = (divR1 * (1 - tol) + divR2 * (1 - tol)) > 0 ? vIn / (divR1 * (1 - tol) + divR2 * (1 - tol)) : 0;
const divPMax = divIMax * divIMax * Math.max(divR1, divR2) * (1 + tol);
  const divTotal = divR1 + divR2;
  const vOut = divTotal > 0 ? (vIn * divR2) / divTotal : 0;
  const divI = divTotal > 0 ? vIn / divTotal : 0;

  const ledData = useMemo(() => {
    const iA = ledImA / 1000;
    if (ledVs <= ledVf || iA <= 0) return null;
    const rExact = (ledVs - ledVf) / iA;
    const rComm = nextStd(rExact, series);
    const iReal = (ledVs - ledVf) / rComm;
    const pR = iReal * iReal * rComm;
    const rating = thermalAlert(pR);
    return { rExact, rComm, pR, rating };
  }, [ledImA, ledVf, ledVs]);

  const reqSeries = useMemo(() => resList.reduce((acc, r) => acc + r, 0), [resList]);
  const reqParallel = useMemo(() => {
    const valid = resList.filter((r) => r > 0);
    return valid.length === 0 ? 0 : 1 / valid.reduce((acc, r) => acc + 1 / r, 0);
  }, [resList]);

  const resValue = (b1 * 10 + b2) * bm;
  const invBands = useMemo(() => {
    if (!Number.isFinite(invOhms) || invOhms <= 0) return null;
    const std = nearestStd(invOhms, series);
    const exp = Math.floor(Math.log10(std) + 1e-12) - 1;
    const mant = Math.round(std / Math.pow(10, exp));
    const d1 = Math.floor(mant / 10);
    const d2 = mant % 10;
    const mult = Math.pow(10, exp);
    return {
      std,
      n1: DIGIT_BANDS.find((x) => x.digit === d1)?.name ?? '—',
      n2: DIGIT_BANDS.find((x) => x.digit === d2)?.name ?? '—',
      nm: MULT_BANDS.find((x) => Math.abs((x.mult ?? 0) - mult) < mult * 0.01)?.name ?? ('×' + formatSI(mult, '')),
    };
  }, [invOhms]);

  const ac = useMemo(() => {
    const C = rcCuF * 1e-6;
    const L = rlcLmH * 1e-3;
    const tau = rcR * C;
    const fc = tau > 0 ? 1 / (2 * Math.PI * tau) : 0;
    const xc = acFreq > 0 && C > 0 ? 1 / (2 * Math.PI * acFreq * C) : 0;
    const xl = 2 * Math.PI * acFreq * L;
    const z = Math.sqrt(rcR * rcR + xc * xc);
    const gain = z > 0 ? xc / z : 0;
    const db = gain > 0 ? 20 * Math.log10(gain) : -99;
    const phaseRad = fc > 0 ? -Math.atan(acFreq / fc) : 0;
    const phaseDeg = (phaseRad * 180) / Math.PI;
    const f0 = L > 0 && C > 0 ? 1 / (2 * Math.PI * Math.sqrt(L * C)) : 0;
    const qFactor = rcR > 0 && C > 0 ? (1 / rcR) * Math.sqrt(L / C) : 0;
    const inPts: string[] = [];
    const outPts: string[] = [];
    for (let x = 0; x <= 360; x += 6) {
      const th = (x / 360) * Math.PI * 4;
      inPts.push(x + ',' + (55 - 42 * Math.sin(th)).toFixed(1));
      outPts.push(x + ',' + (55 - 42 * gain * Math.sin(th + phaseRad)).toFixed(1));
    }
    return { tau, fc, xc, xl, z, db, phaseDeg, f0, qFactor, inPts: inPts.join(' '), outPts: outPts.join(' ') };
  }, [acFreq, rcCuF, rcR, rlcLmH]);

  const unsigned8 = useMemo(() => bits.reduce((acc, bit, idx) => acc + (bit ? 1 << (7 - idx) : 0), 0), [bits]);
  const signed8 = unsigned8 >= 128 ? unsigned8 - 256 : unsigned8;
  const c2 = useMemo(() => toTwosComplement(c2Input, c2Bits), [c2Bits, c2Input]);

  const gate = LOGIC_GATES.find((g) => g.id === gateId) ?? LOGIC_GATES[0];
  const gateOut = gate.eval(inA, gate.unary ? 0 : inB);
  const truthRows = gate.unary ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];

  const faSum = faA ^ faB ^ faCin;
  const faCout = (faA & faB) | (faCin & (faA ^ faB));

  const b1Obj = DIGIT_BANDS.find((x) => x.digit === b1);
  const b2Obj = DIGIT_BANDS.find((x) => x.digit === b2);
  const bmObj = MULT_BANDS.find((x) => x.mult === bm);
  const btObj = TOL_BANDS.find((x) => x.tol === bt);

  return (
    <article className="web6-root">
      <div className="web6-inner">
        <header className="web6-header">
          <div>
            <p className="web6-kicker"><span className="web6-pulse" /><span>MEGAHUB / 06 / ELECTRÓNICA INDUSTRIAL & AUTOMÁTICA</span></p>
            <h1 className="web6-title">Lab Electrónica</h1>
            <p className="web6-sub">Instrumento en negro, grises y blanco neón: DC, LED E12, resistencias, osciloscopio RC/RLC, digital C2, puertas lógicas, Full Adder y Arduino/ESP32.</p>
          </div>
          <div className="web6-btn-row">{(['E12','E24','E96'] as ESeries[]).map((s) => <button key={s} type="button" className={'web6-btn' + (series === s ? ' active' : '')} onClick={() => setSeries(s)}>{s}</button>)}<select className="web6-select" style={{ width: 88, height: 30 }} aria-label="Tolerancia" value={tolPct} onChange={(e) => setTolPct(Number(e.target.value))}>{[10,5,2,1,0.5,0.1].map((t) => <option key={t} value={t}>Â±{t}%</option>)}</select></div>
        </header>

        <nav className="web6-tabs" aria-label="Instrumentos">
          {([['dc', 'DC · Ohm · LED'], ['resistor', 'Resistencias'], ['ac', 'AC · RC/RLC'], ['digital', 'Digital · C2'], ['logic', 'Boole · Adder'], ['embedded', 'Arduino · Fórmulas']] as [TabId, string][]).map(([id, label]) => (
            <button key={id} className={'web6-tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>{label}</button>
          ))}
        </nav>

        {tab === 'dc' && (
          <>
            <div className="web6-split">
              <section className="web6-pane">
                <div className="web6-pane-head"><span>Ley de Ohm Â· {ohm ? thermalAlert(ohm.P) : ''}</span></div>
                <div className="web6-btn-row">
                  {(['VI', 'VR', 'VP', 'IR', 'IP', 'RP'] as OhmPair[]).map((p) => (
                    <button key={p} className={'web6-btn' + (pair === p ? ' active' : '')} onClick={() => setPair(p)}>{p}</button>
                  ))}
                </div>
                <div className="web6-ctrl-grid">
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-oa">{PAIR_LABELS[pair][0]}</label><input id="w6-oa" className="web6-input" type="number" step="any" value={ohmA} onChange={(e) => setOhmA(Number(e.target.value))} /></div>
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-ob">{PAIR_LABELS[pair][1]}</label><input id="w6-ob" className="web6-input" type="number" step="any" value={ohmB} onChange={(e) => setOhmB(Number(e.target.value))} /></div>
                </div>
                <div className="web6-grid-4">
                  <div className="web6-kpi"><span className="web6-kpi-k">V</span><span className="web6-kpi-v">{ohm ? formatSI(ohm.V, 'V') : '—'}</span></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">I</span><span className="web6-kpi-v">{ohm ? formatSI(ohm.I, 'A') : '—'}</span></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">R</span><span className="web6-kpi-v">{ohm ? formatSI(ohm.R, 'Ω') : '—'}</span></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">P</span><span className="web6-kpi-v">{ohm ? formatSI(ohm.P, 'W') : '—'}</span></div>
                </div>
              </section>

              <section className="web6-pane">
                <div className="web6-pane-head"><span>Divisor Worst-Case (±{tolPct}%): {formatSI(divVMin, "V")} .. {formatSI(divVMax, "V")}</span></div>
                <div className="web6-ctrl-grid">
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-vin">Vin (V)</label><input id="w6-vin" className="web6-input" type="number" step="any" value={vIn} onChange={(e) => setVIn(Number(e.target.value))} /></div>
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-r1">R1 (Ω)</label><input id="w6-r1" className="web6-input" type="number" step="any" value={divR1} onChange={(e) => setDivR1(Number(e.target.value))} /></div>
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-r2">R2 (Ω)</label><input id="w6-r2" className="web6-input" type="number" step="any" value={divR2} onChange={(e) => setDivR2(Number(e.target.value))} /></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">Vout / I</span><span className="web6-kpi-v">{formatSI(vOut, 'V')}</span><span className="web6-kpi-k">{formatSI(divI, 'A')}</span></div>
                </div>
                <div className="web6-svg-box">
                  <svg viewBox="0 0 280 120" width="100%" height="120" aria-label="Esquema divisor de tensión">
                    <line x1="110" y1="12" x2="110" y2="30" stroke="#fff" strokeWidth="1.5" />
                    <rect x="96" y="30" width="28" height="24" fill="#050505" stroke="#fff" strokeWidth="1.5" />
                    <line x1="110" y1="54" x2="110" y2="70" stroke="#fff" strokeWidth="1.5" />
                    <rect x="96" y="70" width="28" height="24" fill="#050505" stroke="#fff" strokeWidth="1.5" />
                    <line x1="110" y1="94" x2="110" y2="110" stroke="#fff" strokeWidth="1.5" />
                    <line x1="94" y1="110" x2="126" y2="110" stroke="#fff" strokeWidth="2" />
                    <line x1="110" y1="62" x2="190" y2="62" stroke="#fff" strokeWidth="1.5" />
                    <circle cx="110" cy="62" r="3" fill="#fff" />
                    <circle cx="190" cy="62" r="3" fill="#fff" />
                    <text x="10" y="20" fill="#b5b5b5" fontSize="11" fontFamily="monospace">Vin {vIn}V</text>
                    <text x="134" y="46" fill="#fff" fontSize="10" fontFamily="monospace">R1 {formatSI(divR1, 'Ω')}</text>
                    <text x="134" y="86" fill="#fff" fontSize="10" fontFamily="monospace">R2 {formatSI(divR2, 'Ω')}</text>
                    <text x="198" y="66" fill="#fff" fontSize="11" fontFamily="monospace">Vout {vOut.toFixed(2)}V</text>
                  </svg>
                </div>
              </section>
            </div>

            <div className="web6-split">
              <section className="web6-pane">
                <div className="web6-pane-head"><span>Resistencia limitadora LED (E12)</span></div>
                <div className="web6-ctrl-grid">
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-vs">Fuente Vs (V)</label><input id="w6-vs" className="web6-input" type="number" step="0.1" value={ledVs} onChange={(e) => setLedVs(Number(e.target.value))} /></div>
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-vf">Caída LED Vf (V)</label><input id="w6-vf" className="web6-input" type="number" step="0.1" value={ledVf} onChange={(e) => setLedVf(Number(e.target.value))} /></div>
                  <div className="web6-field"><label className="web6-label" htmlFor="w6-if">Corriente If (mA)</label><input id="w6-if" className="web6-input" type="number" step="1" value={ledImA} onChange={(e) => setLedImA(Number(e.target.value))} /></div>
                </div>
                {ledData ? (
                  <div className="web6-grid-3">
                    <div className="web6-kpi"><span className="web6-kpi-k">Exacta</span><span className="web6-kpi-v">{formatSI(ledData.rExact, 'Ω')}</span></div>
                    <div className="web6-kpi"><span className="web6-kpi-k">E12 recom.</span><span className="web6-kpi-v">{formatSI(ledData.rComm, 'Ω')}</span></div>
                    <div className="web6-kpi"><span className="web6-kpi-k">Potencia</span><span className="web6-kpi-v">{formatSI(ledData.pR, 'W')}</span><span className="web6-kpi-k">{ledData.rating}</span></div>
                  </div>
                ) : <div className="web6-note">Vs debe ser mayor que Vf e If mayor que 0 mA.</div>}
              </section>

              <section className="web6-pane">
                <div className="web6-pane-head"><span>Equivalente Serie / Paralelo</span></div>
                <div className="web6-list-row">
                  <input className="web6-input" type="number" min={1} value={newRes} onChange={(e) => setNewRes(Number(e.target.value))} aria-label="Nueva resistencia en ohmios" />
                  <button className="web6-btn active" onClick={() => newRes > 0 && setResList((p) => [...p, newRes])}><Plus size={12} /><span>Añadir</span></button>
                </div>
                <div className="web6-btn-row">
                  {resList.map((r, i) => (
                    <button key={i} className="web6-btn" onClick={() => setResList((p) => p.filter((_, idx) => idx !== i))}><span>{formatSI(r, 'Ω')}</span><Trash2 size={10} /></button>
                  ))}
                </div>
                <div className="web6-grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <div className="web6-kpi"><span className="web6-kpi-k">Serie</span><span className="web6-kpi-v">{formatSI(reqSeries, 'Ω')}</span></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">Paralelo</span><span className="web6-kpi-v">{formatSI(reqParallel, 'Ω')}</span></div>
                </div>
              </section>
            </div>
          </>
        )}

        {tab === 'resistor' && (
          <div className="web6-split">
            <section className="web6-pane">
              <div className="web6-pane-head"><span>Decodificador 4 bandas (IEC)</span></div>
              <div className="web6-svg-box">
                <svg viewBox="0 0 360 110" width="100%" height="110" aria-label="Diagrama de resistencia">
                  <line x1="16" y1="55" x2="72" y2="55" stroke="#fff" strokeWidth="4" />
                  <line x1="288" y1="55" x2="344" y2="55" stroke="#fff" strokeWidth="4" />
                  <rect x="72" y="24" width="216" height="62" rx="14" fill="#111" stroke="#fff" strokeWidth="1.8" />
                  <rect x="102" y="25" width="22" height="60" fill={b1Obj?.shade ?? '#333'} stroke="#fff" strokeWidth="0.8" />
                  <rect x="142" y="25" width="22" height="60" fill={b2Obj?.shade ?? '#333'} stroke="#fff" strokeWidth="0.8" />
                  <rect x="182" y="25" width="22" height="60" fill={bmObj?.shade ?? '#333'} stroke="#fff" strokeWidth="0.8" />
                  <rect x="236" y="25" width="22" height="60" fill={btObj?.shade ?? '#333'} stroke="#fff" strokeWidth="0.8" />
                  <text x="113" y="102" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">{b1Obj?.code ?? '--'}</text>
                  <text x="153" y="102" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">{b2Obj?.code ?? '--'}</text>
                  <text x="193" y="102" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">{bmObj?.code ?? '--'}</text>
                  <text x="247" y="102" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace">{btObj?.code ?? '--'}</text>
                </svg>
              </div>
              <div className="web6-ctrl-grid">
                <div className="web6-field"><label className="web6-label" htmlFor="w6-b1">Banda 1</label><select id="w6-b1" className="web6-select" value={b1} onChange={(e) => setB1(Number(e.target.value))}>{DIGIT_BANDS.map((x) => <option key={x.code} value={x.digit!}>{x.name} ({x.digit})</option>)}</select></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-b2">Banda 2</label><select id="w6-b2" className="web6-select" value={b2} onChange={(e) => setB2(Number(e.target.value))}>{DIGIT_BANDS.map((x) => <option key={x.code} value={x.digit!}>{x.name} ({x.digit})</option>)}</select></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-bm">Multiplicador</label><select id="w6-bm" className="web6-select" value={bm} onChange={(e) => setBm(Number(e.target.value))}>{MULT_BANDS.map((x) => <option key={x.code} value={x.mult!}>{x.name} (×{x.mult})</option>)}</select></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-bt">Tolerancia</label><select id="w6-bt" className="web6-select" value={bt} onChange={(e) => setBt(e.target.value)}>{TOL_BANDS.map((x) => <option key={x.code} value={x.tol!}>{x.name} ({x.tol})</option>)}</select></div>
              </div>
              <div className="web6-kpi"><span className="web6-kpi-k">Valor nominal</span><span className="web6-kpi-v">{formatSI(resValue, 'Ω')} {bt}</span></div>
            </section>

            <section className="web6-pane">
              <div className="web6-pane-head"><span>Inverso: Ω → bandas E12</span></div>
              <div className="web6-field"><label className="web6-label" htmlFor="w6-inv">Valor deseado (Ω)</label><input id="w6-inv" className="web6-input" type="number" min={0.1} step="any" value={invOhms} onChange={(e) => setInvOhms(Number(e.target.value))} /></div>
              {invBands && (
                <div className="web6-grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <div className="web6-kpi"><span className="web6-kpi-k">E12 cercana</span><span className="web6-kpi-v">{formatSI(invBands.std, 'Ω')}</span></div>
                  <div className="web6-kpi"><span className="web6-kpi-k">Bandas</span><span className="web6-kpi-v" style={{ fontSize: 14 }}>{invBands.n1} · {invBands.n2} · {invBands.nm}</span></div>
                </div>
              )}
              <div className="web6-note">Escala visual monocromática con códigos IEC (BK, BN, RD, OG, YE, GN, BU, VT, GY, WH, GD, SR) para mantener la identidad negro/blanco neón.</div>
            </section>
          </div>
        )}

        {tab === 'ac' && (
          <div className="web6-split">
            <section className="web6-pane">
              <div className="web6-pane-head"><span>Filtro RC paso bajo & RLC serie</span></div>
              <div className="web6-ctrl-grid">
                <div className="web6-field"><label className="web6-label" htmlFor="w6-rcr">R (Ω)</label><input id="w6-rcr" className="web6-input" type="number" min={1} value={rcR} onChange={(e) => setRcR(Number(e.target.value))} /></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-rcc">C (µF)</label><input id="w6-rcc" className="web6-input" type="number" step="0.1" min={0.001} value={rcCuF} onChange={(e) => setRcCuF(Number(e.target.value))} /></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-l">L (mH) para RLC</label><input id="w6-l" className="web6-input" type="number" step="0.1" min={0.001} value={rlcLmH} onChange={(e) => setRlcLmH(Number(e.target.value))} /></div>
                <div className="web6-field"><label className="web6-label" htmlFor="w6-f">Frecuencia f: {acFreq} Hz</label><input id="w6-f" className="web6-range" type="range" min={1} max={2000} value={acFreq} onChange={(e) => setAcFreq(Number(e.target.value))} /></div>
              </div>
              <div className="web6-grid-4">
                <div className="web6-kpi"><span className="web6-kpi-k">τ = RC</span><span className="web6-kpi-v" style={{ fontSize: 16 }}>{formatSI(ac.tau, 's')}</span><span className="web6-kpi-k">5τ = {formatSI(ac.tau * 5, 's')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Corte fc</span><span className="web6-kpi-v" style={{ fontSize: 16 }}>{formatSI(ac.fc, 'Hz')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Ganancia</span><span className="web6-kpi-v" style={{ fontSize: 16 }}>{ac.db.toFixed(1)} dB</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Fase φ</span><span className="web6-kpi-v" style={{ fontSize: 16 }}>{ac.phaseDeg.toFixed(1)}°</span></div>
              </div>
              <div className="web6-grid-4">
                <div className="web6-kpi"><span className="web6-kpi-k">Xc</span><span className="web6-kpi-v" style={{ fontSize: 15 }}>{formatSI(ac.xc, 'Ω')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Xl</span><span className="web6-kpi-v" style={{ fontSize: 15 }}>{formatSI(ac.xl, 'Ω')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">RLC f0</span><span className="web6-kpi-v" style={{ fontSize: 15 }}>{formatSI(ac.f0, 'Hz')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Factor Q</span><span className="web6-kpi-v" style={{ fontSize: 15 }}>{ac.qFactor.toFixed(2)}</span></div>
              </div>
            </section>

            <section className="web6-pane">
              <div className="web6-pane-head"><span>Osciloscopio dual (Vin gris / Vout blanco neón)</span></div>
              <div className="web6-svg-box">
                <svg viewBox="0 0 360 110" width="100%" height="200" aria-label="Osciloscopio RC">
                  <line x1="0" y1="55" x2="360" y2="55" stroke="#262626" strokeWidth="1" />
                  <line x1="90" y1="0" x2="90" y2="110" stroke="#181818" strokeWidth="1" />
                  <line x1="180" y1="0" x2="180" y2="110" stroke="#262626" strokeWidth="1" />
                  <line x1="270" y1="0" x2="270" y2="110" stroke="#181818" strokeWidth="1" />
                  <polyline fill="none" stroke="#6a6a6a" strokeWidth="1.4" strokeDasharray="4 4" points={ac.inPts} />
                  <polyline fill="none" stroke="#fff" strokeWidth="2.2" points={ac.outPts} style={{ filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.7))' }} />
                </svg>
              </div>
              <div className="web6-btn-row">
  <button type="button" className="web6-btn" onClick={() => downloadText("osciloscopio.csv", buildWaveCsv(ac.inPts, ac.outPts), "text/csv")}><Download size={10} /><span>Wave CSV</span></button>
  <button type="button" className="web6-btn" onClick={() => downloadText("osciloscopio.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110" style="background:#020202"><polyline fill="none" stroke="#666" stroke-dasharray="4 4" points="' + ac.inPts + '"/><polyline fill="none" stroke="#fff" stroke-width="2" points="' + ac.outPts + '"/></svg>', "image/svg+xml")}><Download size={10} /><span>SVG</span></button>
  <button type="button" className="web6-btn" onClick={() => downloadText("bode-rc.csv", buildBodeCsv(ac.fc).csv, "text/csv")}><Download size={10} /><span>Bode CSV</span></button>
</div>
<div className="web6-svg-box"><svg viewBox="0 0 360 110" width="100%" height="110"><line x1="0" y1="18" x2="360" y2="18" stroke="#262626" strokeDasharray="3 3" /><text x="6" y="14" fill="#888" fontSize="9" fontFamily="monospace">BODE -3dB @ fc</text><polyline fill="none" stroke="#fff" strokeWidth="2" points={buildBodeCsv(ac.fc).pts} /></svg></div>
<div className="web6-note">Worst-Case Divisor (Â±{tolPct}%): Vout [{formatSI(divVMin, "V")} .. {formatSI(divVMax, "V")}] Â· {thermalAlert(divPMax)} Â· |Z| = {formatSI(ac.z, "Î©")}.</div>
            </section>
          </div>
        )}

        {tab === 'digital' && (
          <>
            <section className="web6-pane" style={{ border: '1px solid var(--n6-line-hi)' }}>
              <div className="web6-pane-head"><span>Banco interactivo de 8 bits</span></div>
              <div className="web6-bits">
                {bits.map((bit, idx) => (
                  <button key={idx} className={'web6-bit' + (bit ? ' on' : '')} onClick={() => setBits((p) => p.map((b, i) => (i === idx ? (b ? 0 : 1) : b)))}>
                    <span>2^{7 - idx}</span><strong>{bit}</strong><span>{1 << (7 - idx)}</span>
                  </button>
                ))}
              </div>
              <div className="web6-grid-4">
                <div className="web6-kpi"><span className="web6-kpi-k">Unsigned</span><span className="web6-kpi-v">{unsigned8}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">Signed (C2)</span><span className="web6-kpi-v">{signed8}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">HEX</span><span className="web6-kpi-v">0x{unsigned8.toString(16).toUpperCase().padStart(2, '0')}</span></div>
                <div className="web6-kpi"><span className="web6-kpi-k">OCT</span><span className="web6-kpi-v">{unsigned8.toString(8)}</span></div>
              </div>
            </section>

            <section className="web6-pane" style={{ border: '1px solid var(--n6-line-hi)' }}>
              <div className="web6-pane-head">
                <span>Complemento a 2 paso a paso</span>
                <div className="web6-btn-row">
                  <button className={'web6-btn' + (c2Bits === 8 ? ' active' : '')} onClick={() => setC2Bits(8)}>8 bits</button>
                  <button className={'web6-btn' + (c2Bits === 16 ? ' active' : '')} onClick={() => setC2Bits(16)}>16 bits</button>
                </div>
              </div>
              <div className="web6-ctrl-grid">
                <div className="web6-field"><label className="web6-label" htmlFor="w6-c2">Entero con signo ({c2.min} a {c2.max})</label><input id="w6-c2" className="web6-input" type="number" value={c2Input} onChange={(e) => setC2Input(Number(e.target.value))} /></div>
                <div className="web6-kpi"><span className="web6-kpi-k">HEX / BIN</span><span className="web6-kpi-v" style={{ fontSize: 16 }}>{c2.valid ? c2.hex + ' · ' + groupBinary(c2.binary) : 'Fuera de rango'}</span></div>
              </div>
              {c2.valid && <pre className="web6-pre">{c2.steps.join('\n')}</pre>}
            </section>
          </>
        )}

        {tab === 'logic' && (
          <div className="web6-split">
            <section className="web6-pane">
              <div className="web6-pane-head"><span>Simulador de puertas lógicas</span></div>
              <div className="web6-btn-row">{LOGIC_GATES.map((g) => <button key={g.id} className={'web6-btn' + (g.id === gateId ? ' active' : '')} onClick={() => setGateId(g.id)}>{g.id}</button>)}</div>
              <div className="web6-btn-row">
                <button className={'web6-btn' + (inA ? ' active' : '')} onClick={() => setInA((v) => (v ? 0 : 1))}>A = {inA}</button>
                {!gate.unary && <button className={'web6-btn' + (inB ? ' active' : '')} onClick={() => setInB((v) => (v ? 0 : 1))}>B = {inB}</button>}
                <span className={'web6-led' + (gateOut ? ' on' : '')}><span className="web6-led-dot" />Y = {gateOut}</span>
              </div>
              <div className="web6-note"><strong>{gate.expr}</strong> — {gate.desc}</div>
              <div className="web6-table-wrap">
                <table className="web6-table">
                  <thead><tr><th>A</th>{!gate.unary && <th>B</th>}<th>Y</th></tr></thead>
                  <tbody>
                    {truthRows.map((row, i) => {
                      const a = row[0];
                      const b = gate.unary ? 0 : row[1];
                      const active = a === inA && (gate.unary || b === inB);
                      return <tr key={i} className={active ? 'active-row' : ''}><td>{a}</td>{!gate.unary && <td>{b}</td>}<td>{gate.eval(a, b)}</td></tr>;
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="web6-pane">
              <div className="web6-pane-head"><span>Full Adder (Sumador completo 1 bit)</span></div>
              <div className="web6-btn-row">
                <button className={'web6-btn' + (faA ? ' active' : '')} onClick={() => setFaA((v) => (v ? 0 : 1))}>A = {faA}</button>
                <button className={'web6-btn' + (faB ? ' active' : '')} onClick={() => setFaB((v) => (v ? 0 : 1))}>B = {faB}</button>
                <button className={'web6-btn' + (faCin ? ' active' : '')} onClick={() => setFaCin((v) => (v ? 0 : 1))}>Cin = {faCin}</button>
              </div>
              <div className="web6-btn-row">
                <span className={'web6-led' + (faSum ? ' on' : '')}><span className="web6-led-dot" />SUMA = {faSum}</span>
                <span className={'web6-led' + (faCout ? ' on' : '')}><span className="web6-led-dot" />Cout = {faCout}</span>
              </div>
              <div className="web6-note">S = A ⊕ B ⊕ Cin · Cout = (A·B) + (Cin·(A⊕B)) · Decimal: {faA + faB + faCin}</div>
              <div className="web6-pane-head" style={{ marginTop: 6 }}><span>Leyes de Álgebra de Boole</span></div>
              <div className="web6-law-grid">{BOOLEAN_LAWS.map((l) => <div key={l.name} className="web6-law"><span>{l.name}</span><code>{l.formula}</code></div>)}</div>
            </section>
          </div>
        )}

        {tab === 'embedded' && (
          <>
            <div className="web6-split">
              {EMBEDDED_SNIPPETS.map((s) => (
                <section key={s.id} className="web6-pane">
                  <div className="web6-pane-head">
                    <span>{s.board} · {s.title}</span>
                    <button className="web6-btn" onClick={() => handleCopy(s.id, s.code)}>{copiedId === s.id ? <Check size={11} /> : <Copy size={11} />}<span>{copiedId === s.id ? 'Copiado' : 'Copiar'}</span></button>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--n6-soft)' }}>{s.summary}</p>
                  <pre className="web6-pre">{s.code}</pre>
                  <div className="web6-note">{s.note}</div>
                </section>
              ))}
            </div>
            <div className="web6-split">
              <section className="web6-pane">
                <div className="web6-pane-head"><span>Formulario esencial & Laplace</span></div>
                <div className="web6-table-wrap">
                  <table className="web6-table">
                    <thead><tr><th>Tema</th><th>Expresión</th></tr></thead>
                    <tbody>{FORMULAS.map((f) => <tr key={f.name}><td>{f.name}</td><td style={{ color: '#fff' }}>{f.expr}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>
              <section className="web6-pane">
                <div className="web6-pane-head"><span>Seguridad en prácticas de laboratorio</span></div>
                <ul className="web6-lab-list">{LAB_SAFETY.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
                <div className="web6-pane-head" style={{ marginTop: 8 }}><span>Prefijos SI</span></div>
                <div className="web6-grid-4">{SI_PREFIXES.map((p) => <div key={p.name} className="web6-kpi"><span className="web6-kpi-k">{p.name}</span><span className="web6-kpi-v" style={{ fontSize: 15 }}>{p.sym} · {p.exp}</span></div>)}</div>
              </section>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

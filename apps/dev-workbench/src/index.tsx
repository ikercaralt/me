import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AlertCircle, Check, Copy, Download, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { DEFAULT_JSON, HTTP_CODES, REGEX_PRESETS, TS_UTILITIES } from './data';
import { analyzeRedos, apcaGrade, apcaLc, detectFormats, generateSchemas } from './pro';
import {
  base64ToUtf8,
  contrast,
  copyText,
  countNodes,
  downloadFile,
  makeUuid,
  parseHex,
  rgbToHsl,
  slugify,
  sortKeysDeep,
  toCsv,
  utf8ToBase64,
} from './utils';
import './styles.css';

type ToolTab = 'magic' | 'json' | 'regex' | 'layout' | 'encode' | 'convert' | 'ref';
type JsonView = 'code' | 'table' | 'ts' | 'zod';
type LayoutMode = 'grid' | 'flex';

export default function Web4Page() {
  const [tab, setTab] = useState<ToolTab>('magic');
  const [magicIn, setMagicIn] = useState('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJpa2VyY2FyYWx0IiwiZXhwIjoxODMwMDAwMDAwfQ.sig');
  const [bgHex, setBgHex] = useState('#0e1116');
  const [reTimed, setReTimed] = useState<{ matches: { index: number; text: string; groups: string[] }[]; error: string | null; ms: number }>({ matches: [], error: null, ms: 0 });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [jsonInput, setJsonInput] = useState(DEFAULT_JSON);
  const [jsonView, setJsonView] = useState<JsonView>('code');
  const [tableFilter, setTableFilter] = useState('');

  const [pattern, setPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [flags, setFlags] = useState('g');
  const [regexSample, setRegexSample] = useState(
    'Contacto: iker@ejemplo.com o soporte@dominio.es\nFecha: 2026-12-25 · Color: #f2f2f2'
  );
  const [regexNote, setRegexNote] = useState(REGEX_PRESETS[0].note);

  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');
  const [gridCols, setGridCols] = useState(3);
  const [gridAutoFit, setGridAutoFit] = useState(false);
  const [gridMinPx, setGridMinPx] = useState(140);
  const [flexDir, setFlexDir] = useState<'row' | 'column'>('row');
  const [justify, setJustify] = useState('space-between');
  const [align, setAlign] = useState('center');
  const [gapPx, setGapPx] = useState(12);
  const [boxCount, setBoxCount] = useState(6);

  const [encodeInput, setEncodeInput] = useState('Diseño Suizo — Año 2026');
  const [encodeMode, setEncodeMode] = useState<'b64e' | 'b64d' | 'urle' | 'urld' | 'slug'>('b64e');
  const [uuid, setUuid] = useState(() => makeUuid());
  const [sha256, setSha256] = useState('');

  const [pxVal, setPxVal] = useState(24);
  const [basePx, setBasePx] = useState(16);
  const [vwWidth, setVwWidth] = useState(1440);
  const [hexInput, setHexInput] = useState('#ededed');

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500);
    }
  };

  const jsonState = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonInput) as unknown;
      const pretty = JSON.stringify(parsed, null, 2);
      const bytes = new TextEncoder().encode(jsonInput).length;
      const nodes = countNodes(parsed);
      const isObjectArray =
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every((item) => typeof item === 'object' && item !== null && !Array.isArray(item));
      const rows = isObjectArray ? (parsed as Record<string, unknown>[]) : [];
      const schemas = generateSchemas(parsed);
      return { ok: true as const, parsed, pretty, bytes, nodes, rows, tsCode: schemas.ts, zodCode: schemas.zod };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'JSON inválido',
      };
    }
  }, [jsonInput]);

  const tableCols = useMemo(() => {
    if (!jsonState.ok || jsonState.rows.length === 0) return [];
    return Array.from(new Set(jsonState.rows.flatMap((r) => Object.keys(r))));
  }, [jsonState]);

  const filteredRows = useMemo(() => {
    if (!jsonState.ok) return [];
    const q = tableFilter.trim().toLowerCase();
    if (!q) return jsonState.rows;
    return jsonState.rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [jsonState, tableFilter]);

  const regexResult = useMemo(() => {
    if (reTimed.error) return { error: reTimed.error, matches: [] as (string[] & { index: number })[], nodes: [regexSample] as ReactNode[] };
    const nodes: ReactNode[] = []; let cursor = 0;
    reTimed.matches.forEach((item, idx) => {
      if (item.index > cursor) nodes.push(regexSample.slice(cursor, item.index));
      nodes.push(<mark key={idx} className="web4-mark">{item.text}</mark>);
      cursor = item.index + item.text.length;
    });
    if (cursor < regexSample.length) nodes.push(regexSample.slice(cursor));
    return { error: null as string | null, matches: reTimed.matches.map((m) => Object.assign([m.text, ...m.groups], { index: m.index })), nodes };
  }, [reTimed, regexSample]);

  const layoutCss = useMemo(() => {
    if (layoutMode === 'grid') {
      const cols = gridAutoFit
        ? 'repeat(auto-fit, minmax(' + gridMinPx + 'px, 1fr))'
        : 'repeat(' + gridCols + ', minmax(0, 1fr))';
      return [
        '.container {',
        '  display: grid;',
        '  grid-template-columns: ' + cols + ';',
        '  gap: ' + gapPx + 'px;',
        '}',
      ].join('\n');
    }
    return [
      '.container {',
      '  display: flex;',
      '  flex-direction: ' + flexDir + ';',
      '  justify-content: ' + justify + ';',
      '  align-items: ' + align + ';',
      '  flex-wrap: wrap;',
      '  gap: ' + gapPx + 'px;',
      '}',
    ].join('\n');
  }, [align, flexDir, gapPx, gridAutoFit, gridCols, gridMinPx, justify, layoutMode]);

  const encodeOutput = useMemo(() => {
    try {
      if (encodeMode === 'b64e') return { ok: true, value: utf8ToBase64(encodeInput) };
      if (encodeMode === 'b64d') return { ok: true, value: base64ToUtf8(encodeInput) };
      if (encodeMode === 'urle') return { ok: true, value: encodeURIComponent(encodeInput) };
      if (encodeMode === 'urld') return { ok: true, value: decodeURIComponent(encodeInput) };
      return { ok: true, value: slugify(encodeInput) };
    } catch {
      return { ok: false, value: 'Entrada no válida para esta conversión.' };
    }
  }, [encodeInput, encodeMode]);

  useEffect(() => {
    let active = true;
    const computeHash = async () => {
      try {
        if (!crypto?.subtle?.digest) {
          if (active) setSha256('Web Crypto no disponible en este contexto.');
          return;
        }
        const data = new TextEncoder().encode(encodeInput);
        const buf = await crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (active) setSha256(hex);
      } catch {
        if (active) setSha256('No se pudo calcular SHA-256.');
      }
    };
    void computeHash();
    return () => {
      active = false;
    };
  }, [encodeInput]);

  const rgb = parseHex(hexInput);
  const hsl = rgb ? rgbToHsl(rgb) : null;
  const remVal = basePx > 0 ? (pxVal / basePx).toFixed(4) : '0';
  const vwVal = vwWidth > 0 ? ((pxVal / vwWidth) * 100).toFixed(3) : '0';

  const detections = useMemo(() => detectFormats(magicIn), [magicIn]);
const redos = useMemo(() => analyzeRedos(pattern), [pattern]);
useEffect(() => {
  if (tab !== 'regex' || !pattern) return;
  const wSrc = "self.onmessage=function(ev){var t0=performance.now();try{var f=ev.data.flags.indexOf('g')>=0?ev.data.flags:ev.data.flags+'g';var r=new RegExp(ev.data.pattern,f);var out=[],m,g=0;while((m=r.exec(ev.data.text))!==null&&g<200){out.push({index:m.index,text:m[0],groups:m.slice(1)});if(m[0].length===0)r.lastIndex++;g++;}self.postMessage({ok:true,matches:out,ms:performance.now()-t0});}catch(e){self.postMessage({ok:false,error:String(e&&e.message||e),ms:performance.now()-t0});}}";
  let w: Worker | null = null; let u = ""; let done = false;
  try { u = URL.createObjectURL(new Blob([wSrc], { type: "text/javascript" })); w = new Worker(u); } catch { return; }
  const tm = window.setTimeout(() => { if (!done && w) { done = true; w.terminate(); setReTimed({ matches: [], error: "Timeout 250ms: posible ReDoS neutralizado.", ms: 250 }); } }, 250);
  w.onmessage = (ev: MessageEvent<{ ok: boolean; matches?: { index: number; text: string; groups: string[] }[]; error?: string; ms: number }>) => {
    if (done) return; done = true; window.clearTimeout(tm);
    setReTimed(ev.data.ok ? { matches: ev.data.matches ?? [], error: null, ms: ev.data.ms } : { matches: [], error: ev.data.error ?? "InvÃ¡lida", ms: ev.data.ms });
    w?.terminate();
  };
  w.postMessage({ pattern, flags, text: regexSample });
  return () => { done = true; window.clearTimeout(tm); w?.terminate(); if (u) URL.revokeObjectURL(u); };
}, [flags, pattern, regexSample, tab]);
const bgRgb = parseHex(bgHex);
const apcaVal = rgb && bgRgb ? apcaLc(rgb, bgRgb) : null;
const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  return (
    <article className="web4-root">
      <header className="web4-header">
        <div>
          <p className="web4-kicker">MEGAHUB / 04 / DATOS</p>
          <h1 className="web4-title">Dev Workbench</h1>
        </div>
      </header>

      <nav className="web4-tabs" aria-label="Herramientas">
        {(
          [
            ['magic', 'Auto-Detect'],
            ['json', 'JSON / TS / Zod'],
            ['regex', 'Regex Tester'],
            ['layout', 'Grid / Flexbox'],
            ['encode', 'Base64 / Hash / UUID'],
            ['convert', 'Unidades & Color'],
            ['ref', 'HTTP & TS Types'],
          ] as [ToolTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            className={'web4-tab' + (tab === id ? ' active' : '')}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === 'magic' && (
  <div className="web4-split">
    <div className="web4-pane">
      <div className="web4-pane-head"><span><Sparkles size={11} style={{ marginRight: 5 }} />Auto-Detect (JWT / JSON / Hex / Base64 / Epoch / URL)</span></div>
      <textarea className="web4-textarea" value={magicIn} onChange={(e) => setMagicIn(e.target.value)} spellCheck={false} />
      <div className="web4-btn-group">
        <button type="button" className="web4-btn" onClick={() => setMagicIn("4d45474148554220332e30")}>Hex</button>
        <button type="button" className="web4-btn" onClick={() => setMagicIn(String(Math.floor(Date.now() / 1000)))}>Epoch</button>
        <button type="button" className="web4-btn" onClick={() => setMagicIn(utf8ToBase64("Hola MEGAHUB"))}>Base64</button>
      </div>
    </div>
    <div className="web4-pane">
      <div className="web4-pane-head"><span>Detectados ({detections.length})</span></div>
      {detections.length === 0 ? <div className="web4-error">Formato no reconocido.</div> : detections.map((d) => (
        <div key={d.kind} style={{ border: "1px solid var(--border-default)", padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><strong className="mono" style={{ fontSize: 11, color: "var(--accent-teal)" }}>{d.kind} Â· {d.conf}</strong><button type="button" className="web4-btn" style={{ height: 24 }} onClick={() => handleCopy(d.kind, d.output)}><Copy size={10} /></button></div>
          <span className="mono" style={{ fontSize: 10, color: "var(--text-muted)" }}>{d.summary}</span>
          {d.warning && <div className="web4-error"><ShieldAlert size={12} /><span>{d.warning}</span></div>}
          <pre className="web4-ref-code">{d.output}</pre>
        </div>
      ))}
    </div>
  </div>
)}
{tab === 'json' && (
        <>
          <div className="web4-toolbar">
            <div className="web4-btn-group">
              <button
                className="web4-btn"
                onClick={() => jsonState.ok && setJsonInput(JSON.stringify(jsonState.parsed, null, 2))}
              >
                Formatear (2)
              </button>
              <button
                className="web4-btn"
                onClick={() => jsonState.ok && setJsonInput(JSON.stringify(jsonState.parsed, null, 4))}
              >
                Formatear (4)
              </button>
              <button
                className="web4-btn"
                onClick={() => jsonState.ok && setJsonInput(JSON.stringify(jsonState.parsed))}
              >
                Minificar
              </button>
              <button
                className="web4-btn"
                onClick={() =>
                  jsonState.ok && setJsonInput(JSON.stringify(sortKeysDeep(jsonState.parsed), null, 2))
                }
              >
                Ordenar claves
              </button>
            </div>
            <div className="web4-btn-group">
              <button
                className="web4-btn"
                onClick={() =>
                  jsonState.ok && downloadFile('data.json', jsonState.pretty, 'application/json')
                }
              >
                <Download size={11} />
                <span>JSON</span>
              </button>
              <button
                className="web4-btn"
                disabled={!jsonState.ok || jsonState.rows.length === 0}
                onClick={() =>
                  jsonState.ok &&
                  jsonState.rows.length > 0 &&
                  downloadFile('data.csv', toCsv(jsonState.rows), 'text/csv')
                }
              >
                <Download size={11} />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <section className="web4-stats">
            <div className="web4-stat">
              <span className="web4-stat-k">Estado</span>
              <span className="web4-stat-v">{jsonState.ok ? 'VÁLIDO' : 'ERROR'}</span>
            </div>
            <div className="web4-stat">
              <span className="web4-stat-k">Bytes UTF-8</span>
              <span className="web4-stat-v">{jsonState.ok ? jsonState.bytes : '—'}</span>
            </div>
            <div className="web4-stat">
              <span className="web4-stat-k">Nodos</span>
              <span className="web4-stat-v">{jsonState.ok ? jsonState.nodes : '—'}</span>
            </div>
            <div className="web4-stat">
              <span className="web4-stat-k">Filas tabla</span>
              <span className="web4-stat-v">{jsonState.ok ? jsonState.rows.length : 0}</span>
            </div>
          </section>

          {!jsonState.ok && (
            <div className="web4-error">
              <AlertCircle size={13} />
              <span>{jsonState.error}</span>
            </div>
          )}

          <div className="web4-split">
            <div className="web4-pane">
              <div className="web4-pane-head">
                <span>Entrada JSON</span>
                <button className="web4-btn" onClick={() => handleCopy('json-in', jsonInput)}>
                  {copiedId === 'json-in' ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedId === 'json-in' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <textarea
                className="web4-textarea"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                spellCheck={false}
                aria-label="Editor JSON"
              />
            </div>

            <div className="web4-pane">
              <div className="web4-pane-head">
                <div className="web4-btn-group">
                  <button
                    className={'web4-btn' + (jsonView === 'code' ? ' active' : '')}
                    onClick={() => setJsonView('code')}
                  >
                    Salida
                  </button>
                  <button
                    className={'web4-btn' + (jsonView === 'ts' ? ' active' : '')}
                    onClick={() => setJsonView('ts')}
                  >
                    TS
                  </button>
                  <button
                    className={'web4-btn' + (jsonView === 'zod' ? ' active' : '')}
                    onClick={() => setJsonView('zod')}
                  >
                    Zod
                  </button>
                  <button
                    className={'web4-btn' + (jsonView === 'table' ? ' active' : '')}
                    onClick={() => setJsonView('table')}
                  >
                    Tabla
                  </button>
                </div>
                {jsonState.ok && jsonView !== 'table' && (
                  <button
                    className="web4-btn"
                    onClick={() =>
                      handleCopy('json-out', jsonView === 'zod' ? jsonState.zodCode : jsonView === 'ts' ? jsonState.tsCode : jsonState.pretty)
                    }
                  >
                    {copiedId === 'json-out' ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedId === 'json-out' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                )}
              </div>

              {jsonState.ok && jsonView === 'code' && <pre className="web4-pre">{jsonState.pretty}</pre>}
              {jsonState.ok && jsonView === 'ts' && <pre className="web4-pre">{jsonState.tsCode}</pre>}
              {jsonState.ok && jsonView === 'zod' && <pre className="web4-pre">{jsonState.zodCode}</pre>}
              {jsonState.ok && jsonView === 'table' &&
                (jsonState.rows.length === 0 ? (
                  <div className="web4-error">La vista de tabla requiere un array de objetos.</div>
                ) : (
                  <>
                    <input
                      className="web4-input"
                      placeholder="Filtrar filas..."
                      value={tableFilter}
                      onChange={(e) => setTableFilter(e.target.value)}
                    />
                    <div className="web4-table-wrap">
                      <table className="web4-table">
                        <thead>
                          <tr>{tableCols.map((c) => <th key={c}>{c}</th>)}</tr>
                        </thead>
                        <tbody>
                          {filteredRows.map((row, idx) => (
                            <tr key={idx}>
                              {tableCols.map((c) => (
                                <td key={c} className="mono">
                                  {typeof row[c] === 'object' && row[c] !== null
                                    ? JSON.stringify(row[c])
                                    : String(row[c] ?? '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ))}
              {!jsonState.ok && <div className="web4-error">Corrige la sintaxis para ver la salida.</div>}
            </div>
          </div>
        </>
      )}

      {tab === 'regex' && (
        <>
          <div className="web4-btn-group">
            {REGEX_PRESETS.map((p) => (
              <button
                key={p.name}
                className="web4-btn"
                onClick={() => {
                  setPattern(p.pattern);
                  setRegexNote(p.note);
                }}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="web4-split">
            <div className="web4-pane">
              <div className="web4-pane-head"><span>Patrón & flags</span></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="web4-input mono"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  aria-label="Expresión regular"
                />
                <div className="web4-flags">
                  {['g', 'i', 'm'].map((f) => (
                    <button
                      key={f}
                      className={'web4-flag' + (flags.includes(f) ? ' active' : '')}
                      onClick={() => toggleFlag(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="web4-error" style={{ color: redos.risk === 'high' ? 'var(--accent-coral)' : 'var(--text-secondary)' }}><ShieldAlert size={12} /><span>{redos.reason}</span></div>
              <div className="web4-error" style={{ color: 'var(--text-secondary)' }}>{regexNote}</div>
              <label className="web4-label" htmlFor="w4-re-sample">Texto de prueba</label>
              <textarea
                id="w4-re-sample"
                className="web4-textarea sm"
                value={regexSample}
                onChange={(e) => setRegexSample(e.target.value)}
              />
            </div>

            <div className="web4-pane">
              <div className="web4-pane-head">
                <span>Worker: {reTimed.ms.toFixed(2)} ms Â· ReDoS: {redos.risk.toUpperCase()} Â· {regexResult.matches.length} hits</span>
                <button
                  className="web4-btn"
                  onClick={() => handleCopy('regex', '/' + pattern + '/' + flags)}
                >
                  {copiedId === 'regex' ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedId === 'regex' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              {regexResult.error ? (
                <div className="web4-error">{regexResult.error}</div>
              ) : (
                <>
                  <div className="web4-highlight-box">{regexResult.nodes}</div>
                  {regexResult.matches.length > 0 && (
                    <div className="web4-table-wrap">
                      <table className="web4-table">
                        <thead><tr><th>#</th><th>Match</th><th>Posición</th><th>Grupos</th></tr></thead>
                        <tbody>
                          {regexResult.matches.map((m, idx) => (
                            <tr key={idx}>
                              <td className="mono">{idx + 1}</td>
                              <td className="mono">{m[0]}</td>
                              <td className="mono">{m.index}</td>
                              <td className="mono">{m.slice(1).join(' | ') || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {tab === 'layout' && (
        <div className="web4-split">
          <div className="web4-pane">
            <div className="web4-pane-head">
              <span>Configuración</span>
              <div className="web4-btn-group">
                <button
                  className={'web4-btn' + (layoutMode === 'grid' ? ' active' : '')}
                  onClick={() => setLayoutMode('grid')}
                >
                  Grid
                </button>
                <button
                  className={'web4-btn' + (layoutMode === 'flex' ? ' active' : '')}
                  onClick={() => setLayoutMode('flex')}
                >
                  Flexbox
                </button>
              </div>
            </div>

            <div className="web4-ctrl-grid">
              <div className="web4-field">
                <span className="web4-label">Gap: {gapPx}px</span>
                <input className="web4-range" type="range" min={0} max={36} value={gapPx} onChange={(e) => setGapPx(Number(e.target.value))} />
              </div>
              <div className="web4-field">
                <span className="web4-label">Elementos: {boxCount}</span>
                <input className="web4-range" type="range" min={1} max={12} value={boxCount} onChange={(e) => setBoxCount(Number(e.target.value))} />
              </div>

              {layoutMode === 'grid' ? (
                <>
                  <div className="web4-field">
                    <span className="web4-label">Columnas fijas: {gridCols}</span>
                    <input className="web4-range" type="range" min={1} max={6} disabled={gridAutoFit} value={gridCols} onChange={(e) => setGridCols(Number(e.target.value))} />
                  </div>
                  <div className="web4-field">
                    <span className="web4-label">Min auto-fit: {gridMinPx}px</span>
                    <input className="web4-range" type="range" min={90} max={280} step={10} disabled={!gridAutoFit} value={gridMinPx} onChange={(e) => setGridMinPx(Number(e.target.value))} />
                  </div>
                  <div className="web4-field">
                    <button
                      className={'web4-btn' + (gridAutoFit ? ' active' : '')}
                      onClick={() => setGridAutoFit((v) => !v)}
                    >
                      {gridAutoFit ? 'auto-fit activo' : 'Activar auto-fit'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="web4-field">
                    <label className="web4-label" htmlFor="w4-dir">Direction</label>
                    <select id="w4-dir" className="web4-select" value={flexDir} onChange={(e) => setFlexDir(e.target.value as 'row' | 'column')}>
                      <option value="row">row</option>
                      <option value="column">column</option>
                    </select>
                  </div>
                  <div className="web4-field">
                    <label className="web4-label" htmlFor="w4-just">Justify</label>
                    <select id="w4-just" className="web4-select" value={justify} onChange={(e) => setJustify(e.target.value)}>
                      <option value="flex-start">flex-start</option>
                      <option value="center">center</option>
                      <option value="flex-end">flex-end</option>
                      <option value="space-between">space-between</option>
                      <option value="space-around">space-around</option>
                    </select>
                  </div>
                  <div className="web4-field">
                    <label className="web4-label" htmlFor="w4-align">Align</label>
                    <select id="w4-align" className="web4-select" value={align} onChange={(e) => setAlign(e.target.value)}>
                      <option value="stretch">stretch</option>
                      <option value="flex-start">flex-start</option>
                      <option value="center">center</option>
                      <option value="flex-end">flex-end</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            <div className="web4-pane-head" style={{ marginTop: 8 }}>
              <span>CSS generado</span>
              <button className="web4-btn" onClick={() => handleCopy('layout', layoutCss)}>
                {copiedId === 'layout' ? <Check size={11} /> : <Copy size={11} />}
                <span>{copiedId === 'layout' ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
            <pre className="web4-ref-code">{layoutCss}</pre>
          </div>

          <div className="web4-pane">
            <div className="web4-pane-head"><span>Vista previa</span></div>
            <div
              className="web4-layout-stage"
              style={
                layoutMode === 'grid'
                  ? {
                      display: 'grid',
                      gridTemplateColumns: gridAutoFit
                        ? 'repeat(auto-fit, minmax(' + gridMinPx + 'px, 1fr))'
                        : 'repeat(' + gridCols + ', minmax(0, 1fr))',
                      gap: gapPx + 'px',
                    }
                  : {
                      display: 'flex',
                      flexDirection: flexDir,
                      justifyContent: justify,
                      alignItems: align,
                      flexWrap: 'wrap',
                      gap: gapPx + 'px',
                    }
              }
            >
              {Array.from({ length: boxCount }, (_, i) => (
                <div key={i} className="web4-layout-item">
                  {String(i + 1).padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'encode' && (
        <div className="web4-split">
          <div className="web4-pane">
            <div className="web4-pane-head"><span>Texto de entrada</span></div>
            <div className="web4-btn-group">
              {(
                [
                  ['b64e', 'Base64 +'],
                  ['b64d', 'Base64 -'],
                  ['urle', 'URL +'],
                  ['urld', 'URL -'],
                  ['slug', 'Slug'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  className={'web4-btn' + (encodeMode === id ? ' active' : '')}
                  onClick={() => setEncodeMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              className="web4-textarea sm"
              value={encodeInput}
              onChange={(e) => setEncodeInput(e.target.value)}
            />
            <div className="web4-pane-head">
              <span>UUID v4</span>
              <div className="web4-btn-group">
                <button className="web4-btn" onClick={() => setUuid(makeUuid())}>
                  <RefreshCw size={11} />
                  <span>Generar</span>
                </button>
                <button className="web4-btn" onClick={() => handleCopy('uuid', uuid)}>
                  {copiedId === 'uuid' ? <Check size={11} /> : <Copy size={11} />}
                </button>
              </div>
            </div>
            <div className="web4-ref-code">{uuid}</div>
          </div>

          <div className="web4-pane">
            <div className="web4-pane-head">
              <span>Resultado</span>
              {encodeOutput.ok && (
                <button className="web4-btn" onClick={() => handleCopy('enc', encodeOutput.value)}>
                  {copiedId === 'enc' ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedId === 'enc' ? 'Copiado' : 'Copiar'}</span>
                </button>
              )}
            </div>
            <pre className="web4-ref-code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {encodeOutput.value}
            </pre>

            <div className="web4-pane-head" style={{ marginTop: 12 }}>
              <span>Hash SHA-256 (Web Crypto)</span>
              <button className="web4-btn" onClick={() => handleCopy('sha', sha256)}>
                {copiedId === 'sha' ? <Check size={11} /> : <Copy size={11} />}
              </button>
            </div>
            <pre className="web4-ref-code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {sha256}
            </pre>
          </div>
        </div>
      )}

      {tab === 'convert' && (
        <div className="web4-split">
          <div className="web4-pane">
            <div className="web4-pane-head"><span>Unidades CSS</span></div>
            <div className="web4-ctrl-grid">
              <div className="web4-field">
                <label className="web4-label" htmlFor="w4-px">Píxeles (px)</label>
                <input id="w4-px" className="web4-input mono" type="number" value={pxVal} onChange={(e) => setPxVal(Number(e.target.value) || 0)} />
              </div>
              <div className="web4-field">
                <label className="web4-label" htmlFor="w4-base">Raíz (base px)</label>
                <input id="w4-base" className="web4-input mono" type="number" value={basePx} onChange={(e) => setBasePx(Number(e.target.value) || 16)} />
              </div>
              <div className="web4-field">
                <label className="web4-label" htmlFor="w4-vw">Ancho pantalla (px)</label>
                <input id="w4-vw" className="web4-input mono" type="number" value={vwWidth} onChange={(e) => setVwWidth(Number(e.target.value) || 1440)} />
              </div>
            </div>
            <div className="web4-stats" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div className="web4-stat"><span className="web4-stat-k">REM</span><span className="web4-stat-v">{remVal}</span></div>
              <div className="web4-stat"><span className="web4-stat-k">EM</span><span className="web4-stat-v">{remVal}</span></div>
              <div className="web4-stat"><span className="web4-stat-k">VW</span><span className="web4-stat-v">{vwVal}</span></div>
            </div>
          </div>

          <div className="web4-pane">
            <div className="web4-pane-head"><span>Conversor de color & WCAG</span></div>
            <input
              className="web4-input mono"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder="#ededed"
              aria-label="Color texto"
            />
            <input className="web4-input mono" value={bgHex} onChange={(e) => setBgHex(e.target.value)} aria-label="Color fondo" />
            {rgb && hsl ? (
              <>
                <div className="web4-swatch" style={{ background: hexInput }} />
                <div className="web4-ref-code">
                  {[
                    'RGB: rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')',
                    'HSL: hsl(' + hsl[0] + ', ' + hsl[1] + '%, ' + hsl[2] + '%)',
                    'Contraste vs #090909: ' + contrast(rgb, [9, 9, 9]) + ':1',
                    'Contraste vs #f2f2f2: ' + contrast(rgb, [242, 242, 242]) + ':1',
                    apcaVal !== null ? 'APCA (WCAG 3.0) vs ' + bgHex + ': Lc ' + apcaVal.toFixed(1) + ' (' + apcaGrade(apcaVal) + ')' : '',
                  ].join('\n')}
                </div>
              </>
            ) : (
              <div className="web4-error">Introduce un HEX válido (#fff o #1a1a1a).</div>
            )}
          </div>
        </div>
      )}

      {tab === 'ref' && (
        <>
          <div className="web4-pane-head"><span>Utility Types de TypeScript</span></div>
          <section className="web4-card-grid">
            {TS_UTILITIES.map((item) => (
              <div key={item.name} className="web4-ref-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong className="mono" style={{ fontSize: 13 }}>{item.name}</strong>
                  <button className="web4-btn" onClick={() => handleCopy(item.name, item.code)}>
                    {copiedId === item.name ? <Check size={11} /> : <Copy size={11} />}
                  </button>
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.desc}</p>
                <pre className="web4-ref-code">{item.code}</pre>
              </div>
            ))}
          </section>

          <div className="web4-pane-head" style={{ marginTop: 12 }}><span>Códigos de estado HTTP esenciales</span></div>
          <div className="web4-table-wrap">
            <table className="web4-table">
              <thead><tr><th>Código</th><th>Nombre</th><th>Cuándo aparece</th></tr></thead>
              <tbody>
                {HTTP_CODES.map((h) => (
                  <tr key={h.code}>
                    <td className="mono" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{h.code}</td>
                    <td className="mono">{h.title}</td>
                    <td>{h.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </article>
  );
}

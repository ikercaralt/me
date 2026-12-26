import { useEffect, useRef, useState } from 'react';
import { Crosshair, Dna, Download, Flame, Play, RotateCcw, Scissors, Square } from 'lucide-react';
import { ARCHIVE_SIDE, SPECIES, WasmGenomeKernel, type SpeciesId } from './core/wasm-genome';
import { tryInitWebGpu } from './core/webgpu-nca';
import { MorphoSimulation, type StudioMode, type StudioTelemetry, type ViscosityKind } from './core/webgl2-mpm';
export default function MorphoForgePage() {
  const [mode, setMode] = useState<StudioMode>('nca');
  const [scalpel, setScalpel] = useState(false);
  const [stressHeat, setStressHeat] = useState(false);
  const [viscosity, setViscosity] = useState<ViscosityKind>('water');
  const [obstacle, setObstacle] = useState(true);
  const [evolving, setEvolving] = useState(false);
  const [spA, setSpA] = useState<SpeciesId>('reptador');
  const [spB, setSpB] = useState<SpeciesId>('nadador');
  const [selSlot, setSelSlot] = useState<number | null>(null);
  const [archiveTick, setArchiveTick] = useState(0);
  const [backendLabel, setBackendLabel] = useState("INICIALIZANDO...");
  const [tel, setTel] = useState<StudioTelemetry>({ backend: "WEBGL2", wasm: true, cells: 0, stressMax: 0, disp: 0, gen: 0, filledElites: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<MorphoSimulation | null>(null);
  const kernelRef = useRef<WasmGenomeKernel | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const kernel = new WasmGenomeKernel(); kernelRef.current = kernel;
    let disposed = false;
    let gpuDispose: (() => void) | null = null;
    tryInitWebGpu(canvas).then((gpu) => {
      if (disposed) { gpu?.dispose(); return; }
      if (gpu) { gpuDispose = () => gpu.dispose(); setBackendLabel("WEBGPU + WGSL DETECTADO (fallback WebGL2 activo para MPM)"); }
      else setBackendLabel("WEBGL2 FALLBACK");
    }).catch(() => setBackendLabel("WEBGL2 FALLBACK"));
    const sim = new MorphoSimulation(canvas, kernel, setTel, () => setArchiveTick((t) => t + 1));
    simRef.current = sim;
    return () => { disposed = true; gpuDispose?.(); sim.dispose(); simRef.current = null; };
  }, []);
  useEffect(() => { simRef.current?.setMode(mode); }, [mode]);
  useEffect(() => { simRef.current?.setScalpel(scalpel); }, [scalpel]);
  useEffect(() => { simRef.current?.setStressHeat(stressHeat); }, [stressHeat]);
  useEffect(() => { simRef.current?.setViscosity(viscosity); }, [viscosity]);
  useEffect(() => { simRef.current?.setObstacle(obstacle); }, [obstacle]);
  useEffect(() => { simRef.current?.setEvolving(evolving); }, [evolving]);
  const cells = kernelRef.current?.meta ?? [];
  return (
    <div className="mf-shell">
      <header className="mf-top">
        <a className="mf-brand" href="../../index.html"><span className="mf-mark">AF</span><span>MORPHOFORGE &amp; A-LIFE 3D</span></a>
        <nav className="mf-tabs" aria-label="Modos de bio-simulación">
          {([['nca','1 · Morfogénesis NCA'],['chimera','2 · Quimeras'],['mpm','3 · Estrés MLS-MPM'],['evolve','4 · MAP-Elites']] as [StudioMode, string][]).map(([id, lbl]) => (
            <button key={id} type="button" className={'mf-tab' + (mode === id ? ' active' : '')} onClick={() => setMode(id)}>{lbl}</button>
          ))}
        </nav>
      </header>
      <div className="mf-body">
        <div className="mf-view">
          <canvas ref={canvasRef} className="mf-canvas" />
          <div className="mf-badges">
            <span className="mf-pill gpu">{backendLabel}</span>
            <span className="mf-pill wasm">{tel.wasm ? "WASM BINARIO 0-GC" : "TYPED-ARRAY FALLBACK"}</span>
          </div>
          <div className="mf-hint">{scalpel ? "Modo Bisturí Láser: arrastra para amputar y observar regeneración" : "Arrastra para orbitar el espécimen 3D"}</div>
        </div>
        <aside className="mf-panel">
          <div className="mf-sec">
            <span className="mf-sec-t">Telemetría en Vivo</span>
            <div className="mf-kpis">
              <div className="mf-kpi"><span>Células / MP</span><strong>{tel.cells}</strong></div>
              <div className="mf-kpi"><span>Estrés Von Mises</span><strong>{(tel.stressMax * 100).toFixed(0)}%</strong></div>
              <div className="mf-kpi"><span>Desplaz. X</span><strong>{tel.disp.toFixed(2)} m</strong></div>
              <div className="mf-kpi"><span>Generación</span><strong>#{tel.gen}</strong></div>
            </div>
          </div>
          {mode === 'nca' && (
            <div className="mf-sec">
              <span className="mf-sec-t">Tanque 3D NCA &amp; Cirugía</span>
              <div className="mf-row">
                <button type="button" className={'mf-btn' + (scalpel ? ' cut' : '')} onClick={() => setScalpel((v) => !v)}><Scissors size={12} /><span>{scalpel ? 'Bisturí ON' : 'Bisturí Láser'}</span></button>
                <button type="button" className="mf-btn" onClick={() => { setScalpel(false); simRef.current?.seedNca(); }}><RotateCcw size={12} /><span>Semilla</span></button>
                <button type="button" className={"mf-btn" + (stressHeat ? " active" : "")} onClick={() => setStressHeat((v) => !v)}><Flame size={12} /><span>Von Mises</span></button>
              </div>
              <div className="mf-note">Percepción Sobel 3D + Laplaciano 3D con actualización estocástica (fire_rate=0.5). Corta el tejido para observar auto-regeneración.</div>
            </div>
          )}
          {mode === 'chimera' && (
            <div className="mf-sec">
              <span className="mf-sec-t">Cruce Genético en WASM (X&lt;0 vs X&gt;=0)</span>
              <label className="mf-field"><span>Especie A (Hemisferio izq.)</span><select className="mf-select" value={spA} onChange={(e) => setSpA(e.target.value as SpeciesId)}>{SPECIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <label className="mf-field"><span>Especie B (Hemisferio der.)</span><select className="mf-select" value={spB} onChange={(e) => setSpB(e.target.value as SpeciesId)}>{SPECIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <button type="button" className="mf-btn solid" onClick={() => simRef.current?.injectChimera(spA, spB)}><Dna size={12} /><span>Fusionar Quimera</span></button>
            </div>
          )}
          {mode === 'mpm' && (
            <div className="mf-sec">
              <span className="mf-sec-t">Estrés Físico MLS-MPM</span>
              <div className="mf-row">
                <button type="button" className={'mf-btn' + (!stressHeat ? ' active' : '')} onClick={() => setStressHeat(false)}>Biológico</button>
                <button type="button" className={'mf-btn' + (stressHeat ? ' active' : '')} onClick={() => setStressHeat(true)}>Von Mises</button>
                <button type="button" className="mf-btn solid" onClick={() => simRef.current?.fireProjectile()}><Crosshair size={12} /><span>Disparar</span></button>
              </div>
              <label className="mf-field"><span>Viscosidad del entorno</span><select className="mf-select" value={viscosity} onChange={(e) => setViscosity(e.target.value as ViscosityKind)}><option value="air">Aire (bajo arrastre)</option><option value="water">Agua densa</option><option value="gel">Gel viscoelástico</option></select></label>
              <button type="button" className="mf-btn" onClick={() => simRef.current?.rebuildMpm()}><RotateCcw size={12} /><span>Re-ensamblar espécimen</span></button>
            </div>
          )}
          {mode === 'evolve' && (
            <div className="mf-sec">
              <span className="mf-sec-t">Archivo MAP-Elites ({tel.filledElites}/{ARCHIVE_SIDE * ARCHIVE_SIDE})</span>
              <div className="mf-row">
                <button type="button" className="mf-btn solid" onClick={() => setEvolving((v) => !v)}>{evolving ? <Square size={11} /> : <Play size={11} />}<span>{evolving ? "Pausar" : "Evolucionar"}</span></button>
                <button type="button" className={'mf-btn' + (obstacle ? ' active' : '')} onClick={() => setObstacle((v) => !v)}>{obstacle ? 'Obstáculo ON' : 'Obstáculo OFF'}</button>
              </div>
              <div className="mf-map" data-tick={archiveTick}>
                {cells.map((c) => (
                  <button key={c.slot} type="button" className={"mf-cell" + (c.filled ? " filled" : "") + (selSlot === c.slot ? " sel" : "")} style={c.filled ? { background: "hsl(" + Math.round(28 + c.fitness * 140) + ",72%,56%)" } : undefined} onClick={() => { if (!c.filled) return; kernelRef.current?.loadElite(c.slot); simRef.current?.rebuildMpm(); setSelSlot(c.slot); }} title={c.filled ? "Fitness: " + c.fitness.toFixed(2) : "Vacío"}>{c.filled ? Math.round(c.fitness * 99) : "·"}</button>
                ))}
              </div>
              <div className="mf-note">Eje X: Desplazamiento · Eje Y: Complejidad tisular. Haz clic en cualquier celda evolucionada para cargarla al instante.</div>
            </div>
          )}
          <div className="mf-sec">
            <span className="mf-sec-t">Motor Nativo de PC (Offline)</span>
            <div className="mf-row">
              <a className="mf-btn solid" href="../../downloads/morphoforge_engine.py" download="morphoforge_engine.py"><Download size={12} /><span>Python + STL</span></a>
              <a className="mf-btn" href="../../downloads/morphoforge_core.cpp" download="morphoforge_core.cpp"><Download size={12} /><span>C++20 Core</span></a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

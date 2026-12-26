import { useEffect, useRef, useState } from 'react';
import { Download, Mic, Play, RotateCcw, Square, Upload } from 'lucide-react';
import { createArmEngine, type ArmController, type ArmTelemetry } from './engines/ik-arm';
import { MAT_SPECS, PART_OPTS, createPbrEngine, type MatId, type PbrController, type RoverConfig, type RoverMetrics } from './engines/pbr-config';
import { createAudioEngine, type AudioController, type AudioMode, type AudioTelemetry } from './engines/audio-3d';
import { createPhysicsEngine, type PhysicsController, type PhysicsTelemetry, type ScenarioId } from './engines/physics-3d';
type ModuleId = 'arm' | 'pbr' | 'audio' | 'physics';
export default function SpatialStudioPage() {
  const [mod, setMod] = useState<ModuleId>('arm');
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const armRef = useRef<ArmController | null>(null);
  const pbrRef = useRef<PbrController | null>(null);
  const audioRef = useRef<AudioController | null>(null);
  const physRef = useRef<PhysicsController | null>(null);
  const [armTel, setArmTel] = useState<ArmTelemetry>({ jointsDeg: [0,0,0,0,0,0], eePos: [0,0,0], errorMm: 0, condJ: 1, singular: false, gripper: 0.7, holding: null, gamepad: null, autoActive: false });
  const [armTgt, setArmTgt] = useState<[number, number, number]>([1.6, 1.15, 0.9]);
  const [armGrip, setArmGrip] = useState(0.7);
  const [roverCfg, setRoverCfg] = useState<RoverConfig>({ chassis: 1, suspension: 1, wheels: 1, sensor: 1, battery: 1, material: 'carbono' });
  const [roverMet, setRoverMet] = useState<RoverMetrics>({ massKg: 0, powerW: 0, powerToWeight: 0, bomEur: 0, cog: [0,0,0] });
  const [audioMode, setAudioMode] = useState<AudioMode>('waterfall');
  const [audioTel, setAudioTel] = useState<AudioTelemetry>({ sub: 0, bass: 0, mid: 0, high: 0, centroidHz: 0, beat: false, source: 'none' });
  const [scenario, setScenario] = useState<ScenarioId>('torre');
  const [gravity, setGravity] = useState(9.81);
  const [cannonAng, setCannonAng] = useState(28); const [cannonSpd, setCannonSpd] = useState(15); const [cannonCd, setCannonCd] = useState(0.47);
  const [physTel, setPhysTel] = useState<PhysicsTelemetry>({ bodies: 0, sleeping: 0, impactJ: 0, momentum: 0, gravity: 9.81 });
  useEffect(() => {
    const el = stageRef.current; if (!el) return;
    armRef.current = null; pbrRef.current = null; audioRef.current = null; physRef.current = null;
    if (mod === 'arm') { const c = createArmEngine(el, setArmTel); armRef.current = c; return () => c.dispose(); }
    if (mod === 'pbr') { const c = createPbrEngine(el); pbrRef.current = c; setRoverMet(c.update(roverCfg)); return () => c.dispose(); }
    if (mod === 'audio') { const c = createAudioEngine(el, setAudioTel); audioRef.current = c; return () => c.dispose(); }
    const c = createPhysicsEngine(el, setPhysTel); physRef.current = c; return () => c.dispose();
  }, [mod]);
  useEffect(() => { if (mod === 'pbr' && pbrRef.current) setRoverMet(pbrRef.current.update(roverCfg)); }, [mod, roverCfg]);
  useEffect(() => { if (mod === 'audio' && audioRef.current) audioRef.current.setMode(audioMode); }, [mod, audioMode]);
  useEffect(() => { if (mod === 'physics' && physRef.current) physRef.current.setGravity(gravity); }, [mod, gravity]);
  useEffect(() => { if (mod === 'physics' && physRef.current) physRef.current.setCannon(cannonAng, cannonSpd, cannonCd); }, [mod, cannonAng, cannonSpd, cannonCd]);
  const exportBom = () => {
    const b = new Blob([JSON.stringify({ config: roverCfg, metrics: roverMet }, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'rover-datasheet.json'; a.click(); URL.revokeObjectURL(u);
  };
  return (
    <div className="sp-shell">
      <header className="sp-topbar">
        <a className="sp-brand" href="../../index.html"><span className="sp-mark">3D</span><span>SPATIAL &amp; PHYSICS STUDIO</span></a>
        <nav className="sp-tabs" aria-label="Motores 3D">
          {([['arm','1 Â· Brazo 6-DOF'],['pbr','2 Â· Rover PBR'],['audio','3 Â· Espectro FFT'],['physics','4 Â· FÃ­sica & BalÃ­stica']] as [ModuleId, string][]).map(([id, lbl]) => (
            <button key={id} type="button" className={'sp-tab' + (mod === id ? ' active' : '')} onClick={() => setMod(id)}>{lbl}</button>
          ))}
        </nav>
      </header>
      <div className="sp-body">
        <div className="sp-viewport">
          <div ref={stageRef} style={{ width: "100%", height: "100%" }} />
          <div className="sp-hud-hint">Arrastrar: Orbitar Â· Shift+Arrastrar/Click der: Pan Â· Rueda: Zoom Â· 1/2/3: Vistas Â· R: Reset{mod === "arm" ? " Â· Alt+Click: Objetivo Â· Q/E: Altura" : ""}</div>
        </div>
        <aside className="sp-panel">
          {mod === 'arm' && (
            <>
              <div className="sp-sec">
                <span className="sp-sec-title">Control Espacial FABRIK</span>
                <div className="sp-btn-row">
                  <button type="button" className="sp-btn solid" onClick={() => armRef.current?.triggerAuto()}><Play size={11} /><span>Auto Pick &amp; Place</span></button>
                  <button type="button" className="sp-btn" onClick={() => armRef.current?.resetParts()}><RotateCcw size={11} /><span>Reset piezas</span></button>
                </div>
                {(["X", "Y altura", "Z"] as const).map((lbl, idx) => (
                  <label key={lbl} className="sp-field"><span>{lbl}: <b>{armTgt[idx].toFixed(2)} m</b></span>
                    <input className="sp-range" type="range" min={idx === 1 ? 0.2 : -2.6} max={idx === 1 ? 3.4 : 2.6} step={0.05} value={armTgt[idx]} onChange={(e) => { const n = [...armTgt] as [number, number, number]; n[idx] = Number(e.target.value); setArmTgt(n); armRef.current?.setTarget(...n); }} />
                  </label>
                ))}
                <label className="sp-field"><span>Pinza paralela: <b>{Math.round(armGrip * 100)}%</b></span><input className="sp-range" type="range" min={0.05} max={1} step={0.01} value={armGrip} onChange={(e) => { const v = Number(e.target.value); setArmGrip(v); armRef.current?.setGrip(v); }} /></label>
              </div>
              <div className="sp-sec">
                <span className="sp-sec-title">TelemetrÃ­a 6-DOF &amp; Jacobiano</span>
                <div className="sp-kpis">{armTel.jointsDeg.map((d, i) => <div key={i} className="sp-kpi"><span>J{i + 1}</span><strong>{d.toFixed(1)}Â°</strong></div>)}</div>
                <div className="sp-kpis"><div className="sp-kpi"><span>Error IK</span><strong>{armTel.errorMm.toFixed(1)} mm</strong></div><div className="sp-kpi"><span>Cond(J)</span><strong>{armTel.condJ.toFixed(1)}</strong></div></div>
                <div className={armTel.singular ? "sp-warn" : "sp-ok"}>{armTel.singular ? "SINGULARIDAD PRÃXIMA" : "CINEMÃTICA ÃPTIMA"} Â· {armTel.holding ? "PIEZA: " + armTel.holding : "PINZA LIBRE"}</div>
                <div className="sp-ok">{armTel.gamepad ? "GAMEPAD: " + armTel.gamepad : "SIN MANDO (conecta Xbox/PS USB/BT)"}</div>
              </div>
            </>
          )}
          {mod === 'pbr' && (
            <>
              <div className="sp-sec">
                <span className="sp-sec-title">Configurador Modular PBR</span>
                <label className="sp-field"><span>Material procedural</span><select className="sp-select" value={roverCfg.material} onChange={(e) => setRoverCfg((p) => ({ ...p, material: e.target.value as MatId }))}>{(Object.keys(MAT_SPECS) as MatId[]).map((m) => <option key={m} value={m}>{MAT_SPECS[m].label}</option>)}</select></label>
                {([['chassis','Chasis'],['suspension','SuspensiÃ³n'],['wheels','TracciÃ³n'],['sensor','Sensores'],['battery','BaterÃ­a']] as const).map(([key, lbl]) => (
                  <label key={key} className="sp-field"><span>{lbl}</span><select className="sp-select" value={roverCfg[key]} onChange={(e) => setRoverCfg((p) => ({ ...p, [key]: Number(e.target.value) }))}>{PART_OPTS[key].map((o, i) => <option key={o.name} value={i}>{o.name}</option>)}</select></label>
                ))}
              </div>
              <div className="sp-sec">
                <span className="sp-sec-title">IngenierÃ­a &amp; CoG en Vivo</span>
                <div className="sp-kpis">
                  <div className="sp-kpi"><span>Peso Total</span><strong>{roverMet.massKg.toFixed(1)} kg</strong></div>
                  <div className="sp-kpi"><span>Potencia Neta</span><strong>{roverMet.powerW} W</strong></div>
                  <div className="sp-kpi"><span>RelaciÃ³n P/W</span><strong>{roverMet.powerToWeight.toFixed(1)} W/kg</strong></div>
                  <div className="sp-kpi"><span>Coste BOM</span><strong>{roverMet.bomEur} â¬</strong></div>
                </div>
                <div className="sp-ok">CoG: ({roverMet.cog.map((v) => v.toFixed(2)).join(", ")}) m</div>
                <button type="button" className="sp-btn solid" onClick={exportBom}><Download size={12} /><span>Exportar Ficha JSON</span></button>
              </div>
            </>
          )}
          {mod === 'audio' && (
            <>
              <div className="sp-sec">
                <span className="sp-sec-title">Fuentes Web Audio DSP</span>
                <div className="sp-btn-row">
                  <button type="button" className={"sp-btn" + (audioTel.source === "synth" ? " solid" : "")} onClick={() => void audioRef.current?.startSynth()}><Play size={11} /><span>Sinte</span></button>
                  <button type="button" className={"sp-btn" + (audioTel.source === "mic" ? " solid" : "")} onClick={() => void audioRef.current?.startMic()}><Mic size={11} /><span>Micro</span></button>
                  <button type="button" className="sp-btn" onClick={() => fileRef.current?.click()}><Upload size={11} /><span>Audio</span></button>
                  <button type="button" className="sp-btn" onClick={() => audioRef.current?.stopAudio()}><Square size={11} /><span>Stop</span></button>
                  <input ref={fileRef} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void audioRef.current?.loadFile(f); }} />
                </div>
                <div className="sp-btn-row">
                  <button type="button" className={'sp-btn' + (audioMode === 'waterfall' ? ' active' : '')} onClick={() => setAudioMode('waterfall')}>Waterfall 96Ã96</button>
                  <button type="button" className={'sp-btn' + (audioMode === 'sphere' ? ' active' : '')} onClick={() => setAudioMode('sphere')}>Esfera ArmÃ³nica</button>
                </div>
              </div>
              <div className="sp-sec">
                <span className="sp-sec-title">EnergÃ­a por Bandas (FFT 2048)</span>
                {([['Sub-Bass 20-60Hz', audioTel.sub, '#e86a33'], ['Bass 60-250Hz', audioTel.bass, '#e4b04a'], ['Mid 250-4kHz', audioTel.mid, '#35b59a'], ['High 4k-20kHz', audioTel.high, '#5d98e8']] as const).map(([l, v, c]) => (
                  <div key={l} className="sp-field"><span>{l}: <b>{Math.round(v * 100)}%</b></span><div className="sp-band-bar"><div className="sp-band-fill" style={{ width: Math.min(100, v * 140) + "%", background: c }} /></div></div>
                ))}
                <div className="sp-kpis"><div className="sp-kpi"><span>Centroide</span><strong>{Math.round(audioTel.centroidHz)} Hz</strong></div><div className="sp-kpi"><span>Transitorio</span><strong>{audioTel.beat ? "BEAT â" : "â"}</strong></div></div>
              </div>
            </>
          )}
          {mod === 'physics' && (
            <>
              <div className="sp-sec">
                <span className="sp-sec-title">Escenario &amp; Gravedad</span>
                <div className="sp-btn-row">
                  {([['torre','Torre'],['puente','Puente'],['piramide','PirÃ¡mide']] as [ScenarioId, string][]).map(([id, lbl]) => <button key={id} type="button" className={'sp-btn' + (scenario === id ? ' active' : '')} onClick={() => { setScenario(id); physRef.current?.loadScenario(id); }}>{lbl}</button>)}
                </div>
                <select className="sp-select" value={gravity} onChange={(e) => setGravity(Number(e.target.value))}><option value={9.81}>Tierra (9.81 m/sÂ²)</option><option value={1.62}>Luna (1.62 m/sÂ²)</option><option value={3.72}>Marte (3.72 m/sÂ²)</option></select>
              </div>
              <div className="sp-sec">
                <span className="sp-sec-title">CaÃ±Ã³n BalÃ­stico</span>
                <label className="sp-field"><span>Ãngulo: <b>{cannonAng}Â°</b></span><input className="sp-range" type="range" min={5} max={75} value={cannonAng} onChange={(e) => setCannonAng(Number(e.target.value))} /></label>
                <label className="sp-field"><span>Velocidad: <b>{cannonSpd} m/s</b></span><input className="sp-range" type="range" min={6} max={28} value={cannonSpd} onChange={(e) => setCannonSpd(Number(e.target.value))} /></label>
                <label className="sp-field"><span>Arrastre Cd: <b>{cannonCd.toFixed(2)}</b></span><input className="sp-range" type="range" min={0} max={1.2} step={0.01} value={cannonCd} onChange={(e) => setCannonCd(Number(e.target.value))} /></label>
                <div className="sp-btn-row">
                  <button type="button" className="sp-btn solid" onClick={() => physRef.current?.fire()}>Disparar Proyectil</button>
                  <button type="button" className="sp-btn" onClick={() => physRef.current?.loadScenario(scenario)}><RotateCcw size={11} /><span>Reset</span></button>
                </div>
              </div>
              <div className="sp-sec">
                <span className="sp-sec-title">TelemetrÃ­a de Impacto</span>
                <div className="sp-kpis">
                  <div className="sp-kpi"><span>Cuerpos</span><strong>{physTel.bodies}</strong></div>
                  <div className="sp-kpi"><span>Reposo</span><strong>{physTel.sleeping}</strong></div>
                  <div className="sp-kpi"><span>Ek mÃ¡x</span><strong>{physTel.impactJ.toFixed(1)} J</strong></div>
                  <div className="sp-kpi"><span>Momento</span><strong>{physTel.momentum.toFixed(1)} NÂ·s</strong></div>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

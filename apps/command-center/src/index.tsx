import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, Download, Pause, Play, Plus, RotateCcw, Trash2, Upload, Volume2, VolumeX } from 'lucide-react';
import { APPS } from '../../../src/apps.generated.ts';
import './styles.css';
type Priority = 'alta' | 'media' | 'baja';
type TaskFilter = 'all' | 'pending' | 'done';
interface TaskItem { id: string; text: string; priority: Priority; done: boolean; }
interface TimerPreset { id: string; label: string; seconds: number; isFocus: boolean; }
interface PersistedState { tasks: TaskItem[]; note: string; sessions: number; soundEnabled: boolean; }
const STATE_KEY = 'megahub:command-center:state:v2';
const PRESETS: TimerPreset[] = [
  { id: 'focus-25', label: '25m', seconds: 1500, isFocus: true },
  { id: 'deep-50', label: '50m', seconds: 3000, isFocus: true },
  { id: 'break-5', label: '5m', seconds: 300, isFocus: false },
  { id: 'break-15', label: '15m', seconds: 900, isFocus: false },
];
const DEFAULT_TASKS: TaskItem[] = [
  { id: 't-1', text: 'Revisar snippets de Git y seguridad', priority: 'alta', done: false },
  { id: 't-2', text: 'Practicar quiz de C++ y Python', priority: 'media', done: false },
  { id: 't-3', text: 'Auditar despliegue MPA en GitHub Pages', priority: 'baja', done: true },
];
const siblingUrl = (url: string) => '../../' + url.replace(/^\.\//, '');
function readLegacy<T>(key: string, fb: T): T { try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fb; } catch { return fb; } }
function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PersistedState>;
      return { tasks: Array.isArray(p.tasks) ? p.tasks : DEFAULT_TASKS, note: typeof p.note === 'string' ? p.note : '', sessions: typeof p.sessions === 'number' ? p.sessions : 0, soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true };
    }
  } catch { /* fallback */ }
  return { tasks: readLegacy('megahub:web1:tasks:v1', DEFAULT_TASKS), note: readLegacy('megahub:web1:note:v1', 'Prioridad del dÃ­a:\n- Enfocarse en una sola tarea.'), sessions: readLegacy('megahub:web1:sessions:v1', 0), soundEnabled: true };
}
function playTone(freq: number, dur: number, type: OscillatorType, gainVal: number): void {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC(); const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(gainVal, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g); g.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + dur);
    window.setTimeout(() => { void ctx.close(); }, Math.ceil(dur * 1000) + 120);
  } catch { /* blocked */ }
}
const fmtTimer = (sec: number) => { const s = Math.max(0, Math.ceil(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
export default function CommandCenterPage() {
  const [now, setNow] = useState(() => new Date());
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [draft, setDraft] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [appQuery, setAppQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const [secondsLeft, setSecondsLeft] = useState(activePreset.seconds);
  const [deadlineMs, setDeadlineMs] = useState<number | null>(null);
  const running = deadlineMs !== null;
  const taskRef = useRef<HTMLInputElement>(null);
  const appRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const flash = useCallback((m: string) => { setNotice(m); window.setTimeout(() => setNotice((c) => (c === m ? null : c)), 2200); }, []);
  useEffect(() => { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* quota */ } }, [state]);
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    if (deadlineMs === null) return;
    const id = window.setInterval(() => {
      const rem = (deadlineMs - Date.now()) / 1000;
      if (rem <= 0) {
        setDeadlineMs(null); setSecondsLeft(0);
        if (activePreset.isFocus) setState((p) => ({ ...p, sessions: p.sessions + 1 }));
        if (state.soundEnabled) { playTone(523.25, 0.22, 'sine', 0.08); window.setTimeout(() => playTone(659.25, 0.36, 'sine', 0.09), 180); }
        flash('Bloque finalizado: ' + activePreset.label);
      } else setSecondsLeft(rem);
    }, 200);
    return () => window.clearInterval(id);
  }, [activePreset.isFocus, activePreset.label, deadlineMs, flash, state.soundEnabled]);
  const siblingApps = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    return APPS.filter((a) => a.slug !== 'command-center' && (!q || (a.name + ' ' + a.category + ' ' + a.slug).toLowerCase().includes(q)));
  }, [appQuery]);
  const visibleTasks = useMemo(() => (filter === 'pending' ? state.tasks.filter((t) => !t.done) : filter === 'done' ? state.tasks.filter((t) => t.done) : state.tasks), [filter, state.tasks]);
  const clampedIdx = Math.min(selectedIdx, Math.max(0, visibleTasks.length - 1));
  const toggleTask = useCallback((id: string) => { setState((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })); if (state.soundEnabled) playTone(440, 0.06, 'triangle', 0.03); }, [state.soundEnabled]);
  const removeTask = useCallback((id: string) => setState((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== id) })), []);
  const toggleTimer = useCallback(() => {
    if (deadlineMs !== null) { setSecondsLeft(Math.max(0, (deadlineMs - Date.now()) / 1000)); setDeadlineMs(null); }
    else { const b = secondsLeft <= 0 ? activePreset.seconds : secondsLeft; setSecondsLeft(b); setDeadlineMs(Date.now() + b * 1000); }
  }, [activePreset.seconds, deadlineMs, secondsLeft]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'j' || e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, Math.max(0, visibleTasks.length - 1))); }
      else if (k === 'k' || e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(0, i - 1)); }
      else if (e.key === ' ' && visibleTasks[clampedIdx]) { e.preventDefault(); toggleTask(visibleTasks[clampedIdx].id); }
      else if ((k === 'd' || e.key === 'Backspace') && visibleTasks[clampedIdx]) { e.preventDefault(); removeTask(visibleTasks[clampedIdx].id); }
      else if (k === 'n') { e.preventDefault(); taskRef.current?.focus(); }
      else if (k === '/') { e.preventDefault(); appRef.current?.focus(); }
      else if (k === 'f') { e.preventDefault(); toggleTimer(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clampedIdx, removeTask, toggleTask, toggleTimer, visibleTasks]);
  const doneN = state.tasks.filter((t) => t.done).length;
  const pct = state.tasks.length ? Math.round((doneN / state.tasks.length) * 100) : 0;
  const timerPct = Math.min(100, Math.max(0, ((activePreset.seconds - secondsLeft) / activePreset.seconds) * 100));
  const words = state.note.trim() ? state.note.trim().split(/\s+/).length : 0;
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'command-center-backup.json'; a.click(); URL.revokeObjectURL(url);
    flash('Backup JSON exportado.');
  };
  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(String(r.result)) as Partial<PersistedState>;
        if (!Array.isArray(p.tasks)) throw new Error();
        setState({ tasks: p.tasks, note: typeof p.note === 'string' ? p.note : '', sessions: typeof p.sessions === 'number' ? p.sessions : 0, soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true });
        flash('Backup importado.');
      } catch { flash('JSON invÃ¡lido.'); }
    };
    r.readAsText(file); e.target.value = '';
  };
  return (
    <article className="web1-root">
      <header className="web1-header">
        <div><p className="web1-kicker">COMMAND CENTER // SSOT LAUNCHER</p><h1 className="web1-title">Panel Central</h1></div>
        <div className="web1-head-right">
          <div className="web1-chip-group">
            <button type="button" className="web1-btn" onClick={exportJson}><Download size={12} /><span>Export</span></button>
            <button type="button" className="web1-btn" onClick={() => fileRef.current?.click()}><Upload size={12} /><span>Import</span></button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />
          </div>
          <div className="web1-clock-box"><div className="web1-clock">{now.toLocaleTimeString('es-ES', { hour12: false })}</div><div className="web1-date">{now.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}</div></div>
        </div>
      </header>
      {notice && <div className="web1-notice">{notice}</div>}
      <section className="web1-kpi-grid">
        <div className="web1-kpi"><span className="web1-kpi-label">Pendientes</span><span className="web1-kpi-value">{state.tasks.length - doneN}</span></div>
        <div className="web1-kpi"><span className="web1-kpi-label">Hechas</span><span className="web1-kpi-value">{doneN}</span></div>
        <div className="web1-kpi"><span className="web1-kpi-label">Progreso</span><span className="web1-kpi-value">{pct}%</span></div>
        <div className="web1-kpi"><span className="web1-kpi-label">Focus</span><span className="web1-kpi-value">{state.sessions}</span></div>
      </section>
      <section className="web1-panel" style={{ border: "1px solid var(--border-default)" }}>
        <div className="web1-launcher-bar"><span className="web1-panel-title">Lanzador SSOT ({siblingApps.length} apps)</span><input ref={appRef} className="web1-input" style={{ height: 29, width: 200 }} placeholder="Filtrar apps (/) ..." value={appQuery} onChange={(e) => setAppQuery(e.target.value)} /></div>
        <div className="web1-links">{siblingApps.map((app) => <a key={app.slug} className="web1-link-card" style={{ "--cc-accent": app.accentColor } as CSSProperties} href={siblingUrl(app.url)} target="_blank" rel="noopener noreferrer"><span className="web1-link-top"><span>{app.category}</span><ArrowUpRight size={12} /></span><span className="web1-link-title">{app.name}</span></a>)}</div>
      </section>
      <section className="web1-workspace">
        <div className="web1-panel">
          <div className="web1-panel-head"><h2 className="web1-panel-title">Tareas</h2>{doneN > 0 && <button type="button" className="web1-chip" onClick={() => setState((p) => ({ ...p, tasks: p.tasks.filter((t) => !t.done) }))}>Limpiar</button>}</div>
          <form className="web1-task-form" onSubmit={(e) => { e.preventDefault(); const text = draft.trim(); if (!text) return; setState((p) => ({ ...p, tasks: [{ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text, priority, done: false }, ...p.tasks] })); setDraft(''); setSelectedIdx(0); }}>
            <input ref={taskRef} className="web1-input" placeholder="Nueva tarea (N)..." value={draft} onChange={(e) => setDraft(e.target.value)} />
            <select className="web1-select" aria-label="Prioridad" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option></select>
            <button type="submit" className="web1-btn web1-btn-solid"><Plus size={13} /><span>AÃ±adir</span></button>
          </form>
          <div className="web1-filters"><div className="web1-chip-group">{([['all', 'Todas'], ['pending', 'Pendientes'], ['done', 'Hechas']] as [TaskFilter, string][]).map(([v, l]) => <button key={v} type="button" className={'web1-chip' + (filter === v ? ' active' : '')} onClick={() => { setFilter(v); setSelectedIdx(0); }}>{l}</button>)}</div><span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>{visibleTasks.length} ITEMS</span></div>
          <div className="web1-task-list">{visibleTasks.length === 0 ? <div className="web1-empty">Sin tareas</div> : visibleTasks.map((t, idx) => <div key={t.id} className={'web1-task-row' + (idx === clampedIdx ? ' selected' : '')} onClick={() => setSelectedIdx(idx)}><button type="button" className={'web1-check' + (t.done ? ' done' : '')} onClick={(e) => { e.stopPropagation(); toggleTask(t.id); }} aria-label="Completar">{t.done && <Check size={12} />}</button><span className={'web1-task-text' + (t.done ? ' done' : '')}>{t.text}</span><span className="web1-prio" data-prio={t.priority}>{t.priority}</span><button type="button" className="web1-icon-del" onClick={(e) => { e.stopPropagation(); removeTask(t.id); }} aria-label="Eliminar"><Trash2 size={13} /></button></div>)}</div>
          <div className="web1-kbd-bar"><span><kbd className="web1-kbd">J/K</kbd>Mover</span><span><kbd className="web1-kbd">Space</kbd>Done</span><span><kbd className="web1-kbd">D</kbd>Del</span><span><kbd className="web1-kbd">N</kbd>New</span><span><kbd className="web1-kbd">F</kbd>Focus</span></div>
        </div>
        <div className="web1-side-stack">
          <div className="web1-panel">
            <div className="web1-panel-head"><h2 className="web1-panel-title">Focus (Web Audio)</h2><div className="web1-chip-group">{PRESETS.map((p) => <button key={p.id} type="button" className={'web1-chip' + (p.id === presetId ? ' active' : '')} onClick={() => { setDeadlineMs(null); setPresetId(p.id); setSecondsLeft(p.seconds); }}>{p.label}</button>)}</div></div>
            <div className="web1-timer-display">{fmtTimer(secondsLeft)}</div>
            <div className="web1-progress-track"><div className="web1-progress-fill" style={{ width: timerPct + "%" }} /></div>
            <div className="web1-timer-actions">
              <button type="button" className="web1-btn web1-btn-solid" onClick={toggleTimer}>{running ? <Pause size={13} /> : <Play size={13} />}<span>{running ? "Pausar" : "Iniciar"}</span></button>
              <button type="button" className="web1-btn" onClick={() => { setDeadlineMs(null); setSecondsLeft(activePreset.seconds); }}><RotateCcw size={13} /></button>
              <button type="button" className="web1-btn" onClick={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}>{state.soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}<span>{state.soundEnabled ? "Audio" : "Mute"}</span></button>
            </div>
          </div>
          <div className="web1-panel">
            <div className="web1-panel-head"><h2 className="web1-panel-title">Notas</h2><span className="mono" style={{ fontSize: 10, color: "var(--text-muted)" }}>AUTO</span></div>
            <textarea className="web1-textarea" value={state.note} onChange={(e) => setState((p) => ({ ...p, note: e.target.value }))} aria-label="Notas" />
            <div className="web1-note-meta"><span>{words} palabras</span><span>{state.note.length} chars</span></div>
          </div>
        </div>
      </section>
    </article>
  );
}

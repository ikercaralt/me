import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import './styles.css';

type Priority = 'alta' | 'media' | 'baja';
type TaskFilter = 'all' | 'pending' | 'done';

interface TaskItem {
  id: string;
  text: string;
  priority: Priority;
  done: boolean;
}

interface TimerPreset {
  id: string;
  label: string;
  seconds: number;
}

const STORAGE = {
  tasks: 'megahub:web1:tasks:v1',
  note: 'megahub:web1:note:v1',
  sessions: 'megahub:web1:sessions:v1',
} as const;

const PRESETS: TimerPreset[] = [
  { id: 'focus-25', label: '25m', seconds: 25 * 60 },
  { id: 'deep-50', label: '50m', seconds: 50 * 60 },
  { id: 'break-5', label: '5m', seconds: 5 * 60 },
  { id: 'break-15', label: '15m', seconds: 15 * 60 },
];

const QUICK_MODULES = [
  { code: '03', href: '../engineering-vault/index.html', title: 'Bóveda de Ingeniería' },
  { code: '04', href: '../dev-workbench/index.html', title: 'Dev Workbench' },
  { code: '05', href: '../code-codex/index.html', title: 'Codex de Ingeniería' },
  { code: '06', href: '../electronics-lab/index.html', title: 'Lab Electrónica' },
];

const DEFAULT_TASKS: TaskItem[] = [
  { id: 't-1', text: 'Repasar snippets en Bóveda (web3)', priority: 'alta', done: false },
  { id: 't-2', text: 'Practicar quiz de C++ y Python en Codex (web5)', priority: 'media', done: false },
  { id: 't-3', text: 'Publicar módulos principales en GitHub Pages', priority: 'baja', done: true },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Web1Page() {
  const [now, setNow] = useState(() => new Date());
  const [tasks, setTasks] = useState<TaskItem[]>(() => readJson(STORAGE.tasks, DEFAULT_TASKS));
  const [draft, setDraft] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const [secondsLeft, setSecondsLeft] = useState<number>(activePreset.seconds);
  const [running, setRunning] = useState<boolean>(false);
  const [sessions, setSessions] = useState<number>(() => readJson(STORAGE.sessions, 0));
  const [note, setNote] = useState<string>(() =>
    readJson(STORAGE.note, 'Prioridad del día:\n- Mantener el foco en una sola tarea.\n- Documentar decisiones clave.')
  );

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    writeJson(STORAGE.tasks, tasks);
  }, [tasks]);

  useEffect(() => {
    writeJson(STORAGE.note, note);
  }, [note]);

  useEffect(() => {
    writeJson(STORAGE.sessions, sessions);
  }, [sessions]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (presetId.startsWith('focus') || presetId.startsWith('deep')) {
            setSessions((count) => count + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [presetId, running]);

  const completedCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);
  const pendingCount = tasks.length - completedCount;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.done);
    if (filter === 'done') return tasks.filter((t) => t.done);
    return tasks;
  }, [filter, tasks]);

  const wordCount = useMemo(() => {
    const trimmed = note.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [note]);

  const progressPct = Math.round(((activePreset.seconds - secondsLeft) / activePreset.seconds) * 100);
  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTasks((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        priority,
        done: false,
      },
      ...prev,
    ]);
    setDraft('');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
  };

  const selectPreset = (preset: TimerPreset) => {
    setRunning(false);
    setPresetId(preset.id);
    setSecondsLeft(preset.seconds);
  };

  const formattedTime = now.toLocaleTimeString('es-ES', { hour12: false });
  const formattedDate = now.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="web1-root">
      <header className="web1-header">
        <div>
          <p className="web1-kicker">MEGAHUB / 01 / SISTEMAS</p>
          <h1 className="web1-title">Panel Central</h1>
        </div>
        <div className="web1-clock-box">
          <div className="web1-clock">{formattedTime}</div>
          <div className="web1-date">{formattedDate}</div>
        </div>
      </header>

      <section className="web1-kpi-grid" aria-label="Indicadores">
        <div className="web1-kpi">
          <span className="web1-kpi-label">Pendientes</span>
          <span className="web1-kpi-value">{pendingCount}</span>
        </div>
        <div className="web1-kpi">
          <span className="web1-kpi-label">Completadas</span>
          <span className="web1-kpi-value">{completedCount}</span>
        </div>
        <div className="web1-kpi">
          <span className="web1-kpi-label">Progreso</span>
          <span className="web1-kpi-value">{completionPct}%</span>
        </div>
        <div className="web1-kpi">
          <span className="web1-kpi-label">Sesiones Focus</span>
          <span className="web1-kpi-value">{sessions}</span>
        </div>
      </section>

      <section className="web1-links" aria-label="Accesos directos">
        {QUICK_MODULES.map((m) => (
          <a key={m.code} className="web1-link-card" href={m.href} target="_blank" rel="noopener noreferrer">
            <span className="web1-link-top"><span>{m.code}</span><ArrowUpRight size={12} /></span>
            <span className="web1-link-title">{m.title}</span>
          </a>
        ))}
      </section>

      <section className="web1-workspace">
        <div className="web1-panel">
          <div className="web1-panel-head">
            <h2 className="web1-panel-title">Tareas operativas</h2>
            {completedCount > 0 && (
              <button className="web1-chip" onClick={clearCompleted}>Limpiar hechas</button>
            )}
          </div>

          <form className="web1-task-form" onSubmit={handleAddTask}>
            <input
              className="web1-input"
              placeholder="Añadir nueva tarea..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <select
              className="web1-select"
              aria-label="Prioridad"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
            <button type="submit" className="web1-btn web1-btn-solid">
              <Plus size={13} />
              <span>Añadir</span>
            </button>
          </form>

          <div className="web1-filters">
            <div className="web1-chip-group">
              {([
                ['all', 'Todas'],
                ['pending', 'Pendientes'],
                ['done', 'Hechas'],
              ] as [TaskFilter, string][]).map(([value, label]) => (
                <button
                  key={value}
                  className={`web1-chip ${filter === value ? 'active' : ''}`}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {visibleTasks.length} REGISTROS
            </span>
          </div>

          <div className="web1-task-list">
            {visibleTasks.length === 0 ? (
              <div className="web1-empty">Sin tareas en esta vista</div>
            ) : (
              visibleTasks.map((task) => (
                <div key={task.id} className="web1-task-row">
                  <button
                    className={`web1-check ${task.done ? 'done' : ''}`}
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? 'Marcar pendiente' : 'Marcar completada'}
                  >
                    {task.done && <Check size={12} />}
                  </button>
                  <span className={`web1-task-text ${task.done ? 'done' : ''}`}>{task.text}</span>
                  <span className="web1-prio" data-prio={task.priority}>{task.priority}</span>
                  <button
                    className="web1-icon-del"
                    onClick={() => removeTask(task.id)}
                    aria-label="Eliminar tarea"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="web1-side-stack">
          <div className="web1-panel">
            <div className="web1-panel-head">
              <h2 className="web1-panel-title">Temporizador Focus</h2>
              <div className="web1-chip-group">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    className={`web1-chip ${preset.id === presetId ? 'active' : ''}`}
                    onClick={() => selectPreset(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="web1-timer-display">{formatTimer(secondsLeft)}</div>
            <div className="web1-progress-track">
              <div
                className="web1-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
              />
            </div>
            <div className="web1-timer-actions">
              <button
                className="web1-btn web1-btn-solid"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(activePreset.seconds);
                  setRunning((v) => !v);
                }}
              >
                {running ? <Pause size={13} /> : <Play size={13} />}
                <span>{running ? 'Pausar' : 'Iniciar'}</span>
              </button>
              <button
                className="web1-btn"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(activePreset.seconds);
                }}
              >
                <RotateCcw size={13} />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>

          <div className="web1-panel">
            <div className="web1-panel-head">
              <h2 className="web1-panel-title">Notas rápidas</h2>
              <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                AUTOGUARDADO
              </span>
            </div>
            <textarea
              className="web1-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Escribe apuntes o ideas rápidas..."
              aria-label="Bloc de notas"
            />
            <div className="web1-note-meta">
              <span>{wordCount} palabras</span>
              <span>{note.length} caracteres</span>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

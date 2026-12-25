import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Bookmark, Check, Copy, Download, ExternalLink, Plus, RotateCcw, Search, Trash2, Upload } from 'lucide-react';
import { LANGS, TRACKS, TRACK_META, type EntryKind, type EntryLevel, type LangId, type PersonalNote, type TrackId } from './types';
import { JS_TS_ENTRIES } from './data/js-ts';
import { CPP_JAVA_ENTRIES } from './data/cpp-java';
import { PY_GH_ENTRIES } from './data/py-gh';
import { COMPARE_TOPICS } from './data/compare';
import { QUIZ_QUESTIONS, RESOURCES_BY_TRACK, ROADMAP_STEPS } from './data/study';
import './styles.css';

type MainTab = 'codex' | 'compare' | 'quiz' | 'roadmap' | 'notes';
const ALL_ENTRIES = [...JS_TS_ENTRIES, ...CPP_JAVA_ENTRIES, ...PY_GH_ENTRIES];
const FENCE = String.fromCharCode(96, 96, 96);
const STORAGE = {
  favs: 'megahub:web5:favs:v1',
  mastered: 'megahub:web5:mastered:v1',
  roadmap: 'megahub:web5:roadmap:v1',
  notes: 'megahub:web5:notes:v1',
  bestStreak: 'megahub:web5:bestStreak:v1',
  missedQuiz: 'megahub:web5:missedQuiz:v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeJson<T>(key: string, value: T): void {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}
function downloadFile(name: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export default function Web5Page() {
  const [tab, setTab] = useState<MainTab>('codex');
  const [track, setTrack] = useState<'Todos' | TrackId>('Todos');
  const [levelFilter, setLevelFilter] = useState<'all' | EntryLevel>('all');
  const [kindFilter, setKindFilter] = useState<'all' | EntryKind>('all');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [onlyPending, setOnlyPending] = useState(false);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const [favs, setFavs] = useState<string[]>(() => readJson(STORAGE.favs, []));
  const [mastered, setMastered] = useState<string[]>(() => readJson(STORAGE.mastered, []));
  const [roadmapDone, setRoadmapDone] = useState<string[]>(() => readJson(STORAGE.roadmap, []));
  const [notes, setNotes] = useState<PersonalNote[]>(() => readJson(STORAGE.notes, []));
  const [bestStreak, setBestStreak] = useState<number>(() => readJson(STORAGE.bestStreak, 0));
  const [missedIds, setMissedIds] = useState<string[]>(() => readJson(STORAGE.missedQuiz, []));

  const [langA, setLangA] = useState<LangId>('JavaScript');
  const [langB, setLangB] = useState<LangId>('Python');
  const [showAllLangs, setShowAllLangs] = useState(false);

  const [quizOnlyMissed, setQuizOnlyMissed] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteTrack, setNoteTrack] = useState<TrackId>('JavaScript');
  const [noteCode, setNoteCode] = useState('');
  const [noteText, setNoteText] = useState('');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => writeJson(STORAGE.favs, favs), [favs]);
  useEffect(() => writeJson(STORAGE.mastered, mastered), [mastered]);
  useEffect(() => writeJson(STORAGE.roadmap, roadmapDone), [roadmapDone]);
  useEffect(() => writeJson(STORAGE.notes, notes), [notes]);
  useEffect(() => writeJson(STORAGE.bestStreak, bestStreak), [bestStreak]);
  useEffect(() => writeJson(STORAGE.missedQuiz, missedIds), [missedIds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && e.key === '/' && tab === 'codex') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab]);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((c) => (c === msg ? null : c)), 2500);
  }, []);

  const handleCopy = useCallback(async (key: string, text: string) => {
    if (await copyText(text)) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1500);
    }
  }, []);

  const toggleId = useCallback((setter: React.Dispatch<React.SetStateAction<string[]>>, id: string) => {
    setter((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const trackStats = useMemo(() => TRACKS.map((t) => {
    const items = ALL_ENTRIES.filter((e) => e.track === t);
    const done = items.filter((e) => mastered.includes(e.id)).length;
    return { track: t, total: items.length, done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
  }), [mastered]);

  const filteredEntries = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return ALL_ENTRIES.filter((e) => {
      if (track !== 'Todos' && e.track !== track) return false;
      if (levelFilter !== 'all' && e.level !== levelFilter) return false;
      if (kindFilter !== 'all' && e.kind !== kindFilter) return false;
      if (onlyFavs && !favs.includes(e.id)) return false;
      if (onlyPending && mastered.includes(e.id)) return false;
      if (!q) return true;
      return (e.title + ' ' + e.summary + ' ' + e.code + ' ' + e.track + ' ' + e.tags.join(' ') + ' ' + e.pitfalls.join(' ')).toLowerCase().includes(q);
    });
  }, [deferredQuery, favs, kindFilter, levelFilter, mastered, onlyFavs, onlyPending, track]);

  const quizPool = useMemo(() => QUIZ_QUESTIONS.filter((q) => {
    if (track !== 'Todos' && q.track !== track) return false;
    if (quizOnlyMissed && !missedIds.includes(q.id)) return false;
    return true;
  }), [missedIds, quizOnlyMissed, track]);

  const currentQuestion = quizPool.length > 0 ? quizPool[quizIdx % quizPool.length] : null;

  const answerQuiz = (optIndex: number) => {
    if (!currentQuestion || selectedOpt !== null) return;
    setSelectedOpt(optIndex);
    if (optIndex === currentQuestion.answer) {
      setStreak((prev) => { const n = prev + 1; setBestStreak((b) => Math.max(b, n)); return n; });
      setMissedIds((prev) => prev.filter((id) => id !== currentQuestion.id));
    } else {
      setStreak(0);
      setMissedIds((prev) => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
    }
  };

  const visibleRoadmap = useMemo(() => (track === 'Todos' ? ROADMAP_STEPS : ROADMAP_STEPS.filter((r) => r.track === track)), [track]);
  const visibleResources = useMemo(() => (track === 'Todos' ? TRACKS : [track]).map((t) => ({ track: t, items: RESOURCES_BY_TRACK[t] })), [track]);
  const visibleNotes = useMemo(() => (track === 'Todos' ? notes : notes.filter((n) => n.track === track)), [notes, track]);

  const totalMasteryPct = Math.round((mastered.filter((id) => ALL_ENTRIES.some((e) => e.id === id)).length / ALL_ENTRIES.length) * 100);
  const roadmapPct = Math.round((roadmapDone.filter((id) => ROADMAP_STEPS.some((r) => r.id === id)).length / ROADMAP_STEPS.length) * 100);

  const exportMarkdown = () => {
    const blocks = filteredEntries.map((e) => ['## [' + e.track + '] ' + e.title, '', e.summary, '', FENCE, e.code, FENCE, '', '**Errores típicos:**', ...e.pitfalls.map((p) => '- ' + p), ''].join('\n'));
    downloadFile('codex-web5.md', '# Codex de Ingeniería\n\n' + blocks.join('\n---\n\n'), 'text/markdown');
  };

  const exportBackup = () => {
    downloadFile('codex-web5-backup.json', JSON.stringify({ favs, mastered, roadmapDone, notes, bestStreak, missedIds }, null, 2), 'application/json');
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result)) as Record<string, unknown>;
        const asStrArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null);
        const f = asStrArr(d.favs); if (f) setFavs(f);
        const m = asStrArr(d.mastered); if (m) setMastered(m);
        const r = asStrArr(d.roadmapDone); if (r) setRoadmapDone(r);
        const q = asStrArr(d.missedIds); if (q) setMissedIds(q);
        if (typeof d.bestStreak === 'number') setBestStreak(d.bestStreak);
        if (Array.isArray(d.notes)) {
          setNotes(d.notes.filter((n): n is PersonalNote => typeof n === 'object' && n !== null && typeof (n as PersonalNote).id === 'string' && typeof (n as PersonalNote).title === 'string'));
        }
        flash('Backup importado correctamente.');
      } catch { flash('Archivo JSON inválido.'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const addNote = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!noteTitle.trim() || (!noteCode.trim() && !noteText.trim())) {
      flash('Añade título y código o explicación.');
      return;
    }
    setNotes((prev) => [{ id: 'note-' + Date.now(), track: noteTrack, title: noteTitle.trim(), code: noteCode.trimEnd(), note: noteText.trim(), createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    setNoteTitle(''); setNoteCode(''); setNoteText('');
    flash('Nota guardada.');
  };

  return (
    <article className="web5-root">
      <header className="web5-header">
        <div>
          <p className="web5-kicker">MEGAHUB / 05 / JS · TS · C++ · JAVA · PYTHON · GITHUB</p>
          <h1 className="web5-title">Codex de Ingeniería</h1>
          <p className="web5-sub">Enciclopedia práctica, comparador de sintaxis entre lenguajes, entrenador técnico, roadmap de aprendizaje, documentación oficial y cuaderno personal.</p>
        </div>
        <div className="web5-head-right">
          <div className="web5-global-kpi">
            <div>Dominado<strong>{totalMasteryPct}%</strong></div>
            <div>Roadmap<strong>{roadmapPct}%</strong></div>
            <div>Racha Quiz<strong>{bestStreak}</strong></div>
          </div>
          <div className="web5-btn-row">
            <button className="web5-btn" onClick={exportMarkdown}><Download size={11} /><span>.MD</span></button>
            <button className="web5-btn" onClick={exportBackup}><Download size={11} /><span>Backup</span></button>
            <button className="web5-btn" onClick={() => fileRef.current?.click()}><Upload size={11} /><span>Importar</span></button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importBackup} />
          </div>
        </div>
      </header>

      {notice && <div className="web5-notice">{notice}</div>}

      <section className="web5-track-strip" aria-label="Filtrar por tecnología">
        {trackStats.map((st) => {
          const active = track === st.track;
          return (
            <button key={st.track} className={'web5-track-card' + (active ? ' active' : '')} onClick={() => { setTrack(active ? 'Todos' : st.track); setQuizIdx(0); setSelectedOpt(null); }}>
              <div className="web5-track-top"><span>{TRACK_META[st.track].short}</span><span>{st.done}/{st.total}</span></div>
              <div className="web5-track-name">{st.track}</div>
              <div className="web5-mini-bar"><div className="web5-mini-fill" style={{ width: st.pct + '%' }} /></div>
            </button>
          );
        })}
      </section>

      <nav className="web5-tabs" aria-label="Vistas del Codex">
        {([['codex', 'Biblioteca (' + ALL_ENTRIES.length + ')'], ['compare', 'Comparador (5 lenguajes)'], ['quiz', 'Quiz técnico (' + QUIZ_QUESTIONS.length + ')'], ['roadmap', 'Roadmap & Recursos'], ['notes', 'Cuaderno propio (' + notes.length + ')']] as [MainTab, string][]).map(([id, label]) => (
          <button key={id} className={'web5-tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      {tab === 'codex' && (
        <>
          <div className="web5-toolbar">
            <div className="web5-filter-group">
              <button className={'web5-btn' + (track === 'Todos' ? ' active' : '')} onClick={() => setTrack('Todos')}>Todos</button>
              <select className="web5-select" aria-label="Filtrar nivel" value={levelFilter} onChange={(e) => setLevelFilter(e.target.value as 'all' | EntryLevel)}>
                <option value="all">Nivel: Todos</option><option value="base">Base</option><option value="intermedio">Intermedio</option><option value="avanzado">Avanzado</option><option value="critico">Crítico</option>
              </select>
              <select className="web5-select" aria-label="Filtrar tipo" value={kindFilter} onChange={(e) => setKindFilter(e.target.value as 'all' | EntryKind)}>
                <option value="all">Tipo: Todos</option><option value="patron">Patrón</option><option value="estructura">Estructura</option><option value="algoritmo">Algoritmo</option><option value="workflow">Workflow</option><option value="debug">Debug</option><option value="rendimiento">Rendimiento</option>
              </select>
              <button className={'web5-btn' + (onlyFavs ? ' active' : '')} onClick={() => setOnlyFavs((v) => !v)}><Bookmark size={11} fill={onlyFavs ? 'currentColor' : 'none'} /><span>{favs.length}</span></button>
              <button className={'web5-btn' + (onlyPending ? ' active' : '')} onClick={() => setOnlyPending((v) => !v)}>Por aprender</button>
            </div>
            <div className="web5-search-wrap">
              <Search size={13} className="web5-search-icon" />
              <input ref={searchRef} className="web5-search" type="search" placeholder="Buscar (/): código, error, Big-O..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>

          {filteredEntries.length === 0 ? <div className="web5-empty">No hay resultados con estos filtros</div> : (
            <section className="web5-grid">
              {filteredEntries.map((entry) => {
                const isFav = favs.includes(entry.id);
                const isDone = mastered.includes(entry.id);
                const isCopied = copiedKey === entry.id;
                return (
                  <div key={entry.id} className={'web5-card' + (isDone ? ' mastered' : '')}>
                    <div className="web5-card-head">
                      <div>
                        <div className="web5-badges">
                          <span className="web5-badge strong">{entry.track}</span><span className="web5-badge">{entry.level}</span><span className="web5-badge">{entry.kind}</span>
                          {entry.complexity && <span className="web5-badge">{entry.complexity}</span>}
                        </div>
                        <h2 className="web5-card-title">{entry.title}</h2>
                      </div>
                      <div className="web5-icon-group">
                        <button className={'web5-icon-btn' + (isDone ? ' done' : '')} onClick={() => toggleId(setMastered, entry.id)} aria-label={isDone ? 'Desmarcar dominado' : 'Marcar dominado'}><Check size={13} /></button>
                        <button className={'web5-icon-btn' + (isFav ? ' active' : '')} onClick={() => toggleId(setFavs, entry.id)} aria-label="Guardar en favoritos"><Bookmark size={12} fill={isFav ? 'currentColor' : 'none'} /></button>
                      </div>
                    </div>
                    <p className="web5-summary">{entry.summary}</p>
                    <div className="web5-code-box">
                      <div className="web5-code-bar"><span>{TRACK_META[entry.track].runtime}</span><button className="web5-copy" onClick={() => handleCopy(entry.id, entry.code)}>{isCopied ? <Check size={11} /> : <Copy size={11} />}<span>{isCopied ? 'Copiado' : 'Copiar'}</span></button></div>
                      <pre className="web5-pre">{entry.code}</pre>
                    </div>
                    <div className="web5-pitfalls">
                      <span className="web5-pitfall-head"><AlertCircle size={11} /><span>Errores típicos / a tener en cuenta</span></span>
                      <ul>{entry.pitfalls.map((p, i) => <li key={i}>{p}</li>)}</ul>
                    </div>
                    <div className="web5-tags">{entry.tags.map((tag) => <span key={tag} className="web5-tag">#{tag}</span>)}</div>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}

      {tab === 'compare' && (
        <>
          <div className="web5-toolbar">
            <div className="web5-filter-group">
              <select className="web5-select" aria-label="Lenguaje A" disabled={showAllLangs} value={langA} onChange={(e) => setLangA(e.target.value as LangId)}>{LANGS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>VS</span>
              <select className="web5-select" aria-label="Lenguaje B" disabled={showAllLangs} value={langB} onChange={(e) => setLangB(e.target.value as LangId)}>{LANGS.map((l) => <option key={l} value={l}>{l}</option>)}</select>
            </div>
            <button className={'web5-btn' + (showAllLangs ? ' active' : '')} onClick={() => setShowAllLangs((v) => !v)}>{showAllLangs ? 'Vista 5 lenguajes' : 'Comparar los 5'}</button>
          </div>
          {COMPARE_TOPICS.map((topic) => {
            const cols = showAllLangs ? LANGS : [langA, langB];
            return (
              <section key={topic.id} className="web5-compare-block">
                <div className="web5-compare-head"><h2>{topic.title}</h2><p>{topic.focus}</p></div>
                <div className={'web5-compare-grid' + (showAllLangs ? ' all' : '')}>
                  {cols.map((lang, idx) => {
                    const key = topic.id + '-' + lang + '-' + idx;
                    return (
                      <div key={key} className="web5-compare-cell">
                        <div className="web5-code-bar"><span>{lang}</span><button className="web5-copy" onClick={() => handleCopy(key, topic.snippets[lang])}>{copiedKey === key ? <Check size={11} /> : <Copy size={11} />}</button></div>
                        <pre className="web5-pre">{topic.snippets[lang]}</pre>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </>
      )}

      {tab === 'quiz' && (
        <>
          <div className="web5-toolbar">
            <div className="web5-filter-group">
              <span className="web5-badge strong">Racha actual: {streak}</span>
              <span className="web5-badge">Récord: {bestStreak}</span>
              <button className={'web5-btn' + (quizOnlyMissed ? ' active' : '')} onClick={() => { setQuizOnlyMissed((v) => !v); setQuizIdx(0); setSelectedOpt(null); }}>Repasar fallos ({missedIds.length})</button>
            </div>
            {missedIds.length > 0 && <button className="web5-btn" onClick={() => setMissedIds([])}><RotateCcw size={11} /><span>Limpiar fallos</span></button>}
          </div>
          {!currentQuestion ? <div className="web5-empty">No hay preguntas pendientes en este filtro</div> : (
            <section className="web5-quiz-box">
              <div className="web5-badges"><span className="web5-badge strong">{currentQuestion.track}</span><span className="web5-badge">{(quizIdx % quizPool.length) + 1} / {quizPool.length}</span></div>
              <h2 className="web5-quiz-prompt">{currentQuestion.prompt}</h2>
              <div className="web5-quiz-options">
                {currentQuestion.options.map((opt, idx) => {
                  const cls = 'web5-option' + (selectedOpt !== null ? (idx === currentQuestion.answer ? ' correct' : idx === selectedOpt ? ' wrong' : '') : '');
                  return <button key={idx} className={cls} disabled={selectedOpt !== null} onClick={() => answerQuiz(idx)}>{opt}</button>;
                })}
              </div>
              {selectedOpt !== null && (
                <>
                  <div className="web5-explain">{currentQuestion.explanation}</div>
                  <div><button className="web5-btn solid" onClick={() => { setSelectedOpt(null); setQuizIdx((p) => p + 1); }}>Siguiente pregunta</button></div>
                </>
              )}
            </section>
          )}
        </>
      )}

      {tab === 'roadmap' && (
        <>
          <section className="web5-compare-block">
            <div className="web5-compare-head"><h2>Hoja de ruta ({roadmapPct}%)</h2><p>Marca hitos a medida que practiques cada tecnología en tu futuro PC.</p></div>
            {visibleRoadmap.map((step) => {
              const done = roadmapDone.includes(step.id);
              return (
                <div key={step.id} className="web5-roadmap-row">
                  <button className={'web5-icon-btn' + (done ? ' done' : '')} onClick={() => toggleId(setRoadmapDone, step.id)} aria-label={step.goal}>{done && <Check size={12} />}</button>
                  <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{step.track} · {step.phase}</span>
                  <span style={{ fontSize: 13, color: done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: done ? 'line-through' : 'none' }}>{step.goal}</span>
                </div>
              );
            })}
          </section>
          {visibleResources.map((group) => (
            <section key={group.track} className="web5-compare-block">
              <div className="web5-compare-head"><h2>Recursos oficiales — {group.track}</h2><p>{TRACK_META[group.track].focus}</p></div>
              <div className="web5-grid">
                {group.items.map((link) => (
                  <a key={link.url} className="web5-res-card" href={link.url} target="_blank" rel="noopener noreferrer">
                    <div className="web5-card-head"><span className="web5-badge">{link.kind}</span><ExternalLink size={12} color="var(--text-muted)" /></div>
                    <strong style={{ fontSize: 14.5 }}>{link.title}</strong>
                    <span className="web5-summary">{link.note}</span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </>
      )}

      {tab === 'notes' && (
        <>
          <form className="web5-form" onSubmit={addNote}>
            <div className="web5-field"><label className="web5-label" htmlFor="w5-nt-title">Título</label><input id="w5-nt-title" className="web5-input" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Ej: Mi plantilla de FastAPI" /></div>
            <div className="web5-field"><label className="web5-label" htmlFor="w5-nt-track">Tecnología</label><select id="w5-nt-track" className="web5-select" value={noteTrack} onChange={(e) => setNoteTrack(e.target.value as TrackId)}>{TRACKS.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
            <div className="web5-field full"><label className="web5-label" htmlFor="w5-nt-code">Código / comando</label><textarea id="w5-nt-code" className="web5-textarea mono" value={noteCode} onChange={(e) => setNoteCode(e.target.value)} /></div>
            <div className="web5-field full"><label className="web5-label" htmlFor="w5-nt-note">Notas / cosas a recordar</label><textarea id="w5-nt-note" className="web5-textarea" value={noteText} onChange={(e) => setNoteText(e.target.value)} /></div>
            <div className="web5-field full" style={{ flexDirection: 'row' }}><button type="submit" className="web5-btn solid"><Plus size={12} /><span>Guardar nota</span></button></div>
          </form>
          {visibleNotes.length === 0 ? <div className="web5-empty">Aún no hay notas personales guardadas</div> : (
            <section className="web5-grid">
              {visibleNotes.map((n) => (
                <div key={n.id} className="web5-card">
                  <div className="web5-card-head">
                    <div><div className="web5-badges"><span className="web5-badge strong">{n.track}</span><span className="web5-badge">{n.createdAt}</span></div><h2 className="web5-card-title">{n.title}</h2></div>
                    <button className="web5-icon-btn" onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))} aria-label="Eliminar nota"><Trash2 size={12} /></button>
                  </div>
                  {n.note && <p className="web5-summary">{n.note}</p>}
                  {n.code && (
                    <div className="web5-code-box">
                      <div className="web5-code-bar"><span>SNIPPET</span><button className="web5-copy" onClick={() => handleCopy(n.id, n.code)}>{copiedKey === n.id ? <Check size={11} /> : <Copy size={11} />}<span>{copiedKey === n.id ? 'Copiado' : 'Copiar'}</span></button></div>
                      <pre className="web5-pre">{n.code}</pre>
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </article>
  );
}

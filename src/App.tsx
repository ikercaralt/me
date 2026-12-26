import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, BookOpen, Bot, Box, Check, Copy, Cpu, Database, Download, LayoutDashboard, Search, Terminal, UserCheck, Wrench, X } from 'lucide-react';
import { APPS, APP_CATEGORIES, type AppManifest } from './apps.generated';

function AppIcon({ name }: { name: string }) {
  switch (name) {
    case 'LayoutDashboard': return <LayoutDashboard size={16} />;
    case 'Database': return <Database size={16} />;
    case 'Wrench': return <Wrench size={16} />;
    case 'BookOpen': return <BookOpen size={16} />;
    case 'Cpu': return <Cpu size={16} />;
    case 'Bot': return <Bot size={16} />;
    case 'UserCheck': return <UserCheck size={16} />;
    default: return <Box size={16} />;
  }
}

function openApp(app: AppManifest) {
  window.open(app.url, '_blank', 'noopener,noreferrer');
}

export default function App() {
  const [category, setCategory] = useState('Todas');
  const [query, setQuery] = useState('');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedCli, setCopiedCli] = useState(false);
  const cmdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen((v) => !v); }
      else if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (cmdOpen) { setCmdQuery(''); setSelectedIdx(0); requestAnimationFrame(() => cmdInputRef.current?.focus()); }
  }, [cmdOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return APPS.filter((app) => {
      if (category !== 'Todas' && app.category !== category) return false;
      if (!q) return true;
      return (app.name + ' ' + app.slug + ' ' + app.category + ' ' + app.description).toLowerCase().includes(q);
    });
  }, [category, query]);

  const cmdItems = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    return !q ? APPS : APPS.filter((a) => (a.name + ' ' + a.slug + ' ' + a.category + ' ' + a.description).toLowerCase().includes(q));
  }, [cmdQuery]);

  return (
    <>
      <header className="launcher-topbar">
        <div className="brand"><span className="brand-mark">M</span><span>MEGAHUB</span></div>
        <button className="cmd-trigger" type="button" onClick={() => setCmdOpen(true)}>
          <Search size={13} /><span>Lanzar app...</span><span className="kbd">⌘K</span>
        </button>
      </header>
      <main className="launcher viewport">
        <section className="hero">
          <div>
            <p className="hero-kicker">MULTI-PAGE APP SUITE // V3.0</p>
            <h1 className="hero-title">MEGAHUB</h1>
            <p className="hero-sub">Aplicaciones independientes compiladas de forma aislada. Cada herramienta se abre en su propia pestaña para máxima velocidad y cero acoplamiento.</p>
          </div>
          <div className="stats">
            <div><div className="stat-label">Apps</div><div className="stat-value" style={{ color: "var(--accent-signal)" }}>{APPS.length}</div></div>
            <div><div className="stat-label">Categorías</div><div className="stat-value" style={{ color: "var(--accent-cobalt)" }}>{APP_CATEGORIES.length}</div></div>
            <div><div className="stat-label">Modo</div><div className="stat-value" style={{ color: "var(--accent-teal)" }}>MPA</div></div>
          </div>
        </section>
        <section className="controls">
          <div className="chips">
            {['Todas', ...APP_CATEGORIES].map((cat) => (
              <button key={cat} type="button" className={'chip' + (category === cat ? ' active' : '')} onClick={() => setCategory(cat)}>{cat}</button>
            ))}
          </div>
          <input className="search-input" type="search" placeholder="Buscar herramienta..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </section>
        {filtered.length === 0 ? (
          <div className="empty">No se encontraron aplicaciones</div>
        ) : (
          <section className="app-grid">
            {filtered.map((app) => {
              const style = { '--card-accent': app.accentColor } as CSSProperties;
              return (
                <a key={app.slug} className="app-card" style={style} href={app.url} target="_blank" rel="noopener noreferrer">
                  <div className="card-top">
                    <span className="card-icon"><AppIcon name={app.icon} /></span>
                    <div className="card-badges">
                      <span className="badge-cat">{app.category}</span>
                      <span className="badge-status">{app.status === "active" ? "ACTIVO" : "BETA"}</span>
                    </div>
                  </div>
                  <div><h2 className="card-title">{app.name}</h2><p className="card-desc">{app.description}</p></div>
                  <div className="card-foot">
                    <span className="card-slug">apps/{app.slug}</span>
                    <span className="card-cta"><span>Abrir en nueva pestaña</span><ArrowUpRight size={13} /></span>
                  </div>
                </a>
              );
            })}
          </section>
        )}
        <section className="native-card" aria-label="Software nativo descargable">
          <div>
            <p className="native-kicker">SOFTWARE NATIVO DE INGENIERÍA (OFFLINE // PC &amp; PORTÁTIL)</p>
            <h2 className="native-title">ENG-CORE TITAN</h2>
            <p className="native-desc">Estación de trabajo científica por terminal en Python puro sin dependencias externas: Routh-Hurwitz, Aberth-Ehrlich, PID Tustin (C/MATLAB), robótica DH/IK, REBT, Quine-McCluskey, VLSM, IEEE-754, TCP y SPC.</p>
            <div className="native-metrics">
              <div className="native-metric"><span>Suites</span><strong>6</strong></div>
              <div className="native-metric"><span>Motores</span><strong>16</strong></div>
              <div className="native-metric"><span>Deps</span><strong>0</strong></div>
              <div className="native-metric"><span>Runtime</span><strong>Py 3.10+</strong></div>
            </div>
          </div>
          <div className="native-right">
            <div className="native-cmd">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Terminal size={13} /><span>python engcore.py</span></span>
              <button type="button" className="native-copy" aria-label="Copiar comando" onClick={() => { void navigator.clipboard?.writeText("python engcore.py"); setCopiedCli(true); window.setTimeout(() => setCopiedCli(false), 1500); }}>{copiedCli ? <Check size={13} /> : <Copy size={13} />}</button>
            </div>
            <div className="native-actions">
              <a className="native-btn solid" href="./downloads/engcore.py" download="engcore.py"><Download size={13} /><span>Descargar engcore.py</span></a>
              <a className="native-btn" href="./downloads/README-ENGCORE.md" download="README-ENGCORE.md"><Download size={13} /><span>Guía &amp; .exe</span></a>
            </div>
          </div>
        </section>
        <section className="native-card" aria-label="MorphoForge Native Engine" style={{ borderTopColor: "#5d98e8" }}>
          <div>
            <p className="native-kicker" style={{ color: "#5d98e8" }}>MORPHOFORGE NATIVE ENGINE (OFFLINE // PYTHON &amp; C++20)</p>
            <h2 className="native-title">MorphoForge Core</h2>
            <p className="native-desc">Motor científico descargable: CPPN morfológico, simulación MLS-MPM diferenciable con Adjoint Method, exportador binario STL multi-material y núcleo C++20 + OpenMP alineado a caché.</p>
            <div className="native-metrics">
              <div className="native-metric"><span>Solver</span><strong>Adjoint</strong></div>
              <div className="native-metric"><span>Export</span><strong>STL Bin</strong></div>
              <div className="native-metric"><span>Core</span><strong>C++20</strong></div>
              <div className="native-metric"><span>Parallel</span><strong>OpenMP</strong></div>
            </div>
          </div>
          <div className="native-right">
            <div className="native-actions">
              <a className="native-btn solid" style={{ background: "#5d98e8", borderColor: "#5d98e8" }} href="./downloads/morphoforge_engine.py" download="morphoforge_engine.py"><Download size={13} /><span>morphoforge_engine.py</span></a>
              <a className="native-btn" href="./downloads/morphoforge_core.cpp" download="morphoforge_core.cpp"><Download size={13} /><span>morphoforge_core.cpp</span></a>
            </div>
          </div>
        </section>
        <footer className="footer">
          <span>MEGAHUB MPA · AUTODESCUBRIMIENTO ACTIVO</span>
          <a href="https://github.com/ikercaralt/me" target="_blank" rel="noopener noreferrer">github.com/ikercaralt/me</a>
        </footer>
      </main>
      {cmdOpen && (
        <div className="cmd-backdrop" role="dialog" aria-modal="true" onClick={() => setCmdOpen(false)}>
          <div className="cmd-box" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-head">
              <Search size={15} />
              <input ref={cmdInputRef} className="cmd-input" placeholder="Escribe para abrir en nueva pestaña..." value={cmdQuery} onChange={(e) => { setCmdQuery(e.target.value); setSelectedIdx(0); }} onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, Math.max(0, cmdItems.length - 1))); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(0, i - 1)); }
                else if (e.key === 'Enter' && cmdItems[selectedIdx]) { openApp(cmdItems[selectedIdx]); setCmdOpen(false); }
              }} />
              <button type="button" onClick={() => setCmdOpen(false)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}><X size={15} /></button>
            </div>
            <div className="cmd-list">
              {cmdItems.map((app, i) => (
                <button key={app.slug} type="button" className={'cmd-item' + (i === selectedIdx ? ' selected' : '')} onMouseEnter={() => setSelectedIdx(i)} onClick={() => { openApp(app); setCmdOpen(false); }}>
                  <span>{app.name}</span>
                  <span className="mono" style={{ fontSize: 10, color: "var(--text-muted)" }}>{app.category} ↗</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

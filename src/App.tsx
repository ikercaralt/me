import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  FileCode2,
  Folder,
  Globe,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  PanelLeft,
  Star,
} from 'lucide-react';
import {
  MODE_LABELS,
  STATUS_LABELS,
  STATUS_ORDER,
  type SortDirection,
  type SortField,
  type ViewMode,
  type WebMode,
  type WebStatus,
} from './types';
import {
  loadPinnedIds,
  loadRecentIds,
  loadViewMode,
  savePinnedIds,
  saveRecentIds,
  saveViewMode,
} from './storage';
import { REGISTRY_STATS, WEB_CATEGORIES, WEB_MAP, WEB_REGISTRY } from './registry.generated';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StaticFrame } from './components/StaticFrame';
import { PlaceholderView } from './components/PlaceholderView';

const LAZY_COMPONENTS = new Map(
  WEB_REGISTRY.filter((entry) => typeof entry.load === 'function').map((entry) => [
    entry.meta.id,
    lazy(entry.load!),
  ])
);

function parseRouteId(): string | null {
  const hash = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  return WEB_MAP.has(hash) ? hash : null;
}

function ModeIcon({ mode }: { mode: WebMode }) {
  if (mode === 'react') return <FileCode2 size={11} />;
  if (mode === 'static') return <Globe size={11} />;
  return <Folder size={11} />;
}

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(() => parseRouteId());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [category, setCategory] = useState<string>('Todas');
  const [statusFilter, setStatusFilter] = useState<'all' | WebStatus>('all');
  const [modeFilter, setModeFilter] = useState<'all' | WebMode>('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(() => loadViewMode());
  const [sortField, setSortField] = useState<SortField>('number');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinnedIds());
  const [recentIds, setRecentIds] = useState<string[]>(() => loadRecentIds());

  const navigate = useCallback((id: string | null) => {
    const nextHash = id ? `#/${id}` : '#/';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveId(id);
    if (!id) {
      setFocusMode(false);
      return;
    }
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((item) => item !== id)].slice(0, 8);
      saveRecentIds(next);
      return next;
    });
  }, []);

  const togglePin = useCallback((id: string) => {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev];
      savePinnedIds(next);
      return next;
    });
  }, []);

  const changeViewMode = useCallback((next: ViewMode) => {
    setViewMode(next);
    saveViewMode(next);
  }, []);

  const activeEntry = activeId ? WEB_MAP.get(activeId) ?? null : null;
  const ActiveComponent = activeId ? LAZY_COMPONENTS.get(activeId) ?? null : null;

  const currentIdx = activeEntry
    ? WEB_REGISTRY.findIndex((e) => e.meta.id === activeEntry.meta.id)
    : -1;
  const prevEntry = currentIdx > 0 ? WEB_REGISTRY[currentIdx - 1] : null;
  const nextEntry =
    currentIdx >= 0 && currentIdx < WEB_REGISTRY.length - 1 ? WEB_REGISTRY[currentIdx + 1] : null;

  useEffect(() => {
    const onHashChange = () => setActiveId(parseRouteId());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = activeEntry
      ? `${activeEntry.meta.code} — ${activeEntry.meta.title} | MEGAHUB`
      : 'MEGAHUB';
  }, [activeEntry]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setFocusMode(false);
        setSidebarOpen((v) => !v);
        return;
      }

      if (e.key === 'Escape' && focusMode) {
        setFocusMode(false);
        return;
      }

      if (!isTyping && activeEntry) {
        if (e.key.toLowerCase() === 'f') {
          setFocusMode((v) => !v);
        } else if (e.altKey && e.key === 'ArrowLeft' && prevEntry) {
          navigate(prevEntry.meta.id);
        } else if (e.altKey && e.key === 'ArrowRight' && nextEntry) {
          navigate(nextEntry.meta.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry, focusMode, navigate, nextEntry, prevEntry]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = WEB_REGISTRY.filter(({ meta }) => {
      if (category !== 'Todas' && meta.category !== category) return false;
      if (statusFilter !== 'all' && meta.status !== statusFilter) return false;
      if (modeFilter !== 'all' && meta.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        meta.id.toLowerCase().includes(q) ||
        meta.code.includes(q) ||
        meta.title.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q) ||
        meta.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    const factor = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortField === 'number') {
        return (a.meta.number - b.meta.number) * factor;
      }
      return a.meta[sortField].localeCompare(b.meta[sortField], 'es') * factor;
    });
  }, [category, modeFilter, query, sortDir, sortField, statusFilter]);

  const shellClass = [
    'hub-shell',
    !sidebarOpen ? 'sidebar-collapsed' : '',
    focusMode ? 'focus-mode' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderActiveContent = () => {
    if (!activeEntry) return null;

    if (activeEntry.meta.mode === 'static') {
      return <StaticFrame meta={activeEntry.meta} />;
    }

    if (activeEntry.meta.mode === 'react' && ActiveComponent) {
      return (
        <ErrorBoundary resetKey={activeEntry.meta.id}>
          <Suspense fallback={<div className="loader-state">CARGANDO MÓDULO...</div>}>
            <ActiveComponent />
          </Suspense>
        </ErrorBoundary>
      );
    }

    return <PlaceholderView meta={activeEntry.meta} />;
  };

  return (
    <div className={shellClass}>
      <Sidebar
        entries={WEB_REGISTRY}
        activeId={activeId}
        pinnedIds={pinnedIds}
        recentIds={recentIds}
        onSelect={navigate}
        onTogglePin={togglePin}
        onOpenSearch={() => setCmdOpen(true)}
      />

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn"
              onClick={() => {
                if (focusMode) setFocusMode(false);
                else setSidebarOpen((v) => !v);
              }}
              title="Mostrar u ocultar panel (⌘B)"
              aria-label="Mostrar u ocultar panel lateral"
            >
              <PanelLeft size={15} />
            </button>

            <nav className="breadcrumb" aria-label="Ruta actual">
              <button onClick={() => navigate(null)}>MEGAHUB</button>
              {activeEntry && (
                <>
                  <span className="breadcrumb-sep">/</span>
                  <span className="mono">{activeEntry.meta.code}</span>
                  <span className="breadcrumb-sep">/</span>
                  <span className="breadcrumb-current">{activeEntry.meta.title}</span>
                </>
              )}
            </nav>
          </div>

          <div className="topbar-right">
            {activeEntry && (
              <>
                <span className="mode-badge" style={{ marginRight: 6 }}>
                  <ModeIcon mode={activeEntry.meta.mode} />
                  <span>{MODE_LABELS[activeEntry.meta.mode]}</span>
                </span>
                <button
                  className={`icon-btn ${pinnedIds.includes(activeEntry.meta.id) ? 'active' : ''}`}
                  onClick={() => togglePin(activeEntry.meta.id)}
                  title="Fijar módulo"
                  aria-label="Fijar módulo"
                >
                  <Star
                    size={14}
                    fill={pinnedIds.includes(activeEntry.meta.id) ? 'currentColor' : 'none'}
                  />
                </button>
                <button
                  className="icon-btn"
                  disabled={!prevEntry}
                  onClick={() => prevEntry && navigate(prevEntry.meta.id)}
                  title="Módulo anterior (Alt+←)"
                  aria-label="Módulo anterior"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  className="icon-btn"
                  disabled={!nextEntry}
                  onClick={() => nextEntry && navigate(nextEntry.meta.id)}
                  title="Módulo siguiente (Alt+→)"
                  aria-label="Módulo siguiente"
                >
                  <ChevronRight size={15} />
                </button>
                <button
                  className="icon-btn"
                  onClick={() => setFocusMode((v) => !v)}
                  title="Modo enfoque (F / Esc)"
                  aria-label="Modo enfoque"
                >
                  {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              </>
            )}
          </div>
        </header>

        <div className="viewport">
          {activeEntry ? (
            renderActiveContent()
          ) : (
            <div className="index-page">
              <section className="hero">
                <div>
                  <p className="hero-kicker">SISTEMA MODULAR // ARQUITECTURA SUIZA</p>
                  <h1 className="hero-title">MEGAHUB</h1>
                </div>
                <div className="hero-stats">
                  <div>
                    <div className="hero-stat-label">Total</div>
                    <div className="hero-stat-value">{REGISTRY_STATS.total}</div>
                  </div>
                  <div>
                    <div className="hero-stat-label">Activos</div>
                    <div className="hero-stat-value">{REGISTRY_STATS.active}</div>
                  </div>
                  <div>
                    <div className="hero-stat-label">React</div>
                    <div className="hero-stat-value">{REGISTRY_STATS.react}</div>
                  </div>
                  <div>
                    <div className="hero-stat-label">HTML</div>
                    <div className="hero-stat-value">{REGISTRY_STATS.static}</div>
                  </div>
                </div>
              </section>

              <div className="controls-bar">
                <div className="filter-stack">
                  {['Todas', ...WEB_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      className={`filter-chip ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}

                  <select
                    className="filter-select"
                    aria-label="Filtrar por estado"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | WebStatus)}
                  >
                    <option value="all">Estado: Todos</option>
                    <option value="active">Activo</option>
                    <option value="wip">En curso</option>
                    <option value="draft">Borrador</option>
                  </select>

                  <select
                    className="filter-select"
                    aria-label="Filtrar por modo"
                    value={modeFilter}
                    onChange={(e) => setModeFilter(e.target.value as 'all' | WebMode)}
                  >
                    <option value="all">Tipo: Todos</option>
                    <option value="react">React</option>
                    <option value="static">HTML</option>
                    <option value="placeholder">Base</option>
                  </select>
                </div>

                <div className="view-tools">
                  <input
                    className="inline-search"
                    type="search"
                    placeholder="Filtrar índice..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button
                    className={`icon-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => changeViewMode('grid')}
                    title="Vista cuadrícula"
                    aria-label="Vista cuadrícula"
                  >
                    <LayoutGrid size={14} />
                  </button>
                  <button
                    className={`icon-btn ${viewMode === 'table' ? 'active' : ''}`}
                    onClick={() => changeViewMode('table')}
                    title="Vista tabla"
                    aria-label="Vista tabla"
                  >
                    <List size={14} />
                  </button>
                  <button
                    className={`icon-btn ${viewMode === 'board' ? 'active' : ''}`}
                    onClick={() => changeViewMode('board')}
                    title="Vista tablero"
                    aria-label="Vista tablero"
                  >
                    <Columns3 size={14} />
                  </button>
                </div>
              </div>

              <div className="results-meta">
                <span>
                  {filteredEntries.length} de {REGISTRY_STATS.total} módulos
                </span>
                {recentIds.length > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={11} />
                    <span>Último: {recentIds[0]}</span>
                  </span>
                )}
              </div>

              {filteredEntries.length === 0 ? (
                <div className="empty-state">NO HAY MÓDULOS QUE COINCIDAN CON LOS FILTROS</div>
              ) : viewMode === 'grid' ? (
                <div className="web-grid">
                  {filteredEntries.map(({ meta }) => {
                    const isPinned = pinnedIds.includes(meta.id);
                    return (
                      <div
                        key={meta.id}
                        className="web-card"
                        role="button"
                        tabIndex={0}
                        onClick={() => navigate(meta.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(meta.id);
                          }
                        }}
                      >
                        <div className="web-card-top">
                          <span className="web-card-num">
                            {meta.code} · {meta.id}
                          </span>
                          <div className="web-card-meta-right">
                            <span className="status-badge" data-status={meta.status}>
                              <span className="status-dot" />
                              {STATUS_LABELS[meta.status]}
                            </span>
                            <button
                              className={`card-star ${isPinned ? 'pinned' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePin(meta.id);
                              }}
                              aria-label={isPinned ? `Desfijar ${meta.id}` : `Fijar ${meta.id}`}
                            >
                              <Star size={12} fill={isPinned ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="web-card-title">{meta.title}</div>
                          <p className="web-card-desc">{meta.description}</p>
                        </div>

                        <div className="web-card-bottom">
                          <span className="web-card-footer-left">
                            <span>{meta.category}</span>
                            <span className="mode-badge">
                              <ModeIcon mode={meta.mode} />
                              <span>{MODE_LABELS[meta.mode]}</span>
                            </span>
                          </span>
                          <ArrowUpRight size={13} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : viewMode === 'table' ? (
                <div className="table-wrap">
                  <table className="web-table">
                    <thead>
                      <tr>
                        <th style={{ width: 72 }}>
                          <button
                            className={`sort-btn ${sortField === 'number' ? 'active' : ''}`}
                            onClick={() => toggleSort('number')}
                          >
                            <span>Nº</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th style={{ width: 92 }}>ID</th>
                        <th>
                          <button
                            className={`sort-btn ${sortField === 'title' ? 'active' : ''}`}
                            onClick={() => toggleSort('title')}
                          >
                            <span>Título</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th>
                          <button
                            className={`sort-btn ${sortField === 'category' ? 'active' : ''}`}
                            onClick={() => toggleSort('category')}
                          >
                            <span>Categoría</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th>
                          <button
                            className={`sort-btn ${sortField === 'mode' ? 'active' : ''}`}
                            onClick={() => toggleSort('mode')}
                          >
                            <span>Tipo</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th>
                          <button
                            className={`sort-btn ${sortField === 'status' ? 'active' : ''}`}
                            onClick={() => toggleSort('status')}
                          >
                            <span>Estado</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                        <th>
                          <button
                            className={`sort-btn ${sortField === 'updatedAt' ? 'active' : ''}`}
                            onClick={() => toggleSort('updatedAt')}
                          >
                            <span>Fecha</span>
                            <ArrowUpDown size={10} />
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEntries.map(({ meta }) => (
                        <tr key={meta.id} onClick={() => navigate(meta.id)}>
                          <td className="mono">{meta.code}</td>
                          <td className="mono">{meta.id}</td>
                          <td className="table-title">{meta.title}</td>
                          <td>{meta.category}</td>
                          <td>
                            <span className="mode-badge">
                              <ModeIcon mode={meta.mode} />
                              <span>{MODE_LABELS[meta.mode]}</span>
                            </span>
                          </td>
                          <td>
                            <span className="status-badge" data-status={meta.status}>
                              <span className="status-dot" />
                              {STATUS_LABELS[meta.status]}
                            </span>
                          </td>
                          <td className="mono" style={{ fontSize: 11 }}>
                            {meta.updatedAt}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="board-grid">
                  {STATUS_ORDER.map((st) => {
                    const colItems = filteredEntries.filter((e) => e.meta.status === st);
                    return (
                      <section key={st} className="board-col">
                        <div className="board-col-header">
                          <span>{STATUS_LABELS[st]}</span>
                          <span>{colItems.length}</span>
                        </div>
                        <div className="board-col-body">
                          {colItems.map(({ meta }) => (
                            <button
                              key={meta.id}
                              className="board-card"
                              onClick={() => navigate(meta.id)}
                            >
                              <div className="board-card-head">
                                <span>
                                  {meta.code} · {meta.id}
                                </span>
                                <span className="mode-badge">{MODE_LABELS[meta.mode]}</span>
                              </div>
                              <div className="board-card-title">{meta.title}</div>
                              <div className="board-card-cat">{meta.category}</div>
                            </button>
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <CommandPalette
        open={cmdOpen}
        entries={WEB_REGISTRY}
        pinnedIds={pinnedIds}
        onClose={() => setCmdOpen(false)}
        onSelect={navigate}
      />
    </div>
  );
}

import { useState } from 'react';
import { ChevronDown, ChevronRight, Clock, LayoutGrid, Pin, Search, Star } from 'lucide-react';
import type { WebRegistryEntry } from '../registry.generated';

interface SidebarProps {
  entries: WebRegistryEntry[];
  activeId: string | null;
  pinnedIds: string[];
  recentIds: string[];
  onSelect: (id: string | null) => void;
  onTogglePin: (id: string) => void;
  onOpenSearch: () => void;
}

export function Sidebar({
  entries,
  activeId,
  pinnedIds,
  recentIds,
  onSelect,
  onTogglePin,
  onOpenSearch,
}: SidebarProps) {
  const [showPinned, setShowPinned] = useState(true);
  const [showRecent, setShowRecent] = useState(false);
  const [showAll, setShowAll] = useState(true);

  const byId = new Map(entries.map((e) => [e.meta.id, e]));
  const pinnedEntries = pinnedIds
    .map((id) => byId.get(id))
    .filter((e): e is WebRegistryEntry => Boolean(e));
  const recentEntries = recentIds
    .map((id) => byId.get(id))
    .filter((e): e is WebRegistryEntry => Boolean(e));

  const renderRow = (entry: WebRegistryEntry) => {
    const { meta } = entry;
    const isPinned = pinnedIds.includes(meta.id);
    return (
      <div
        key={meta.id}
        className={`sidebar-row ${activeId === meta.id ? 'active' : ''}`}
      >
        <button
          className="sidebar-item"
          onClick={() => onSelect(meta.id)}
          aria-current={activeId === meta.id ? 'page' : undefined}
          title={`${meta.code} — ${meta.title}`}
        >
          <span className="sidebar-item-num">{meta.code}</span>
          <span className="sidebar-item-title">{meta.title}</span>
        </button>
        <button
          className={`sidebar-pin-btn ${isPinned ? 'pinned' : ''}`}
          onClick={() => onTogglePin(meta.id)}
          aria-label={isPinned ? `Desfijar ${meta.id}` : `Fijar ${meta.id}`}
          title={isPinned ? 'Desfijar' : 'Fijar'}
        >
          <Star size={11} fill={isPinned ? 'currentColor' : 'none'} />
        </button>
      </div>
    );
  };

  return (
    <aside className="sidebar" aria-label="Navegación principal">
      <div className="sidebar-header">
        <button className="sidebar-brand" onClick={() => onSelect(null)}>
          <span className="sidebar-brand-mark">M</span>
          <span>MEGAHUB</span>
        </button>
        <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          {String(entries.length).padStart(2, '0')}
        </span>
      </div>

      <button className="sidebar-search-btn" onClick={onOpenSearch}>
        <span className="sidebar-search-left">
          <Search size={13} />
          <span>Ir a módulo...</span>
        </span>
        <span className="kbd">⌘K</span>
      </button>

      <div className="sidebar-scroll">
        <div className={`sidebar-row ${activeId === null ? 'active' : ''}`}>
          <button className="sidebar-item" onClick={() => onSelect(null)}>
            <LayoutGrid size={13} />
            <span className="sidebar-item-title">Índice General</span>
          </button>
        </div>

        {pinnedEntries.length > 0 && (
          <>
            <button
              className="sidebar-group-toggle"
              onClick={() => setShowPinned((v) => !v)}
            >
              <span className="sidebar-group-label">
                {showPinned ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                <Pin size={10} />
                <span>Fijados</span>
              </span>
              <span>{pinnedEntries.length}</span>
            </button>
            {showPinned && pinnedEntries.map(renderRow)}
          </>
        )}

        {recentEntries.length > 0 && (
          <>
            <button
              className="sidebar-group-toggle"
              onClick={() => setShowRecent((v) => !v)}
            >
              <span className="sidebar-group-label">
                {showRecent ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                <Clock size={10} />
                <span>Recientes</span>
              </span>
              <span>{recentEntries.length}</span>
            </button>
            {showRecent && recentEntries.map(renderRow)}
          </>
        )}

        <button
          className="sidebar-group-toggle"
          onClick={() => setShowAll((v) => !v)}
        >
          <span className="sidebar-group-label">
            {showAll ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
            <span>Módulos</span>
          </span>
          <span>{entries.length}</span>
        </button>
        {showAll && entries.map(renderRow)}
      </div>

      <div className="sidebar-footer">
        <span>⌘B PANEL</span>
        <span>ALT ←/→</span>
      </div>
    </aside>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileCode2, Folder, Globe, Search, Star } from 'lucide-react';
import type { WebRegistryEntry } from '../registry.generated';

interface CommandPaletteProps {
  open: boolean;
  entries: WebRegistryEntry[];
  pinnedIds: string[];
  onClose: () => void;
  onSelect: (id: string | null) => void;
}

export function CommandPalette({
  open,
  entries,
  pinnedIds,
  onClose,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return !q
      ? [...entries].sort(
          (a, b) => Number(pinnedIds.includes(b.meta.id)) - Number(pinnedIds.includes(a.meta.id))
        )
      : entries.filter(
          ({ meta }) =>
            meta.id.toLowerCase().includes(q) ||
            meta.code.includes(q) ||
            meta.title.toLowerCase().includes(q) ||
            meta.category.toLowerCase().includes(q) ||
            meta.mode.toLowerCase().includes(q) ||
            meta.tags.some((t) => t.toLowerCase().includes(q))
        );
  }, [entries, pinnedIds, query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      onSelect(filtered[selectedIndex].meta.id);
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const renderModeIcon = (mode: string) => {
    if (mode === 'react') return <FileCode2 size={12} />;
    if (mode === 'static') return <Globe size={12} />;
    return <Folder size={12} />;
  };

  return (
    <div className="cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="cmd-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-wrap">
          <Search size={15} />
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder="Buscar módulo, categoría, modo o etiqueta..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <span className="kbd">ESC</span>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div className="cmd-empty">SIN RESULTADOS</div>
          ) : (
            filtered.map(({ meta }, idx) => (
              <button
                key={meta.id}
                className={`cmd-item ${idx === selectedIndex ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  onSelect(meta.id);
                  onClose();
                }}
              >
                <span className="cmd-item-left">
                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {meta.code}
                  </span>
                  {pinnedIds.includes(meta.id) && <Star size={11} fill="currentColor" />}
                  <span>{meta.title}</span>
                </span>
                <span
                  className="cmd-item-right mono"
                  style={{ fontSize: 10, color: 'var(--text-muted)' }}
                >
                  {renderModeIcon(meta.mode)}
                  <span>{meta.category}</span>
                  <ArrowRight size={11} />
                </span>
              </button>
            ))
          )}
        </div>

        <div className="cmd-footer">
          <span>↑↓ NAVEGAR · ↵ ABRIR</span>
          <span>{filtered.length} RESULTADOS</span>
        </div>
      </div>
    </div>
  );
}

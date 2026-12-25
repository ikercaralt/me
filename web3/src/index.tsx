import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BUILTIN_ENTRIES,
  PC_CHECKLIST,
  VAULT_CATEGORIES,
  type EntryLevel,
  type VaultCategory,
  type VaultEntry,
} from './data';
import './styles.css';

type TabId = 'vault' | 'checklist' | 'new';

const STORAGE = {
  custom: 'megahub:web3:custom:v1',
  favs: 'megahub:web3:favs:v1',
  checks: 'megahub:web3:checks:v1',
} as const;

const FENCE = String.fromCharCode(96, 96, 96);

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
    // Storage unavailable.
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below.
  }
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
  } catch {
    return false;
  }
}

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Web3Page() {
  const [tab, setTab] = useState<TabId>('vault');
  const [customEntries, setCustomEntries] = useState<VaultEntry[]>(() => readJson(STORAGE.custom, []));
  const [favIds, setFavIds] = useState<string[]>(() => readJson(STORAGE.favs, []));
  const [checkedIds, setCheckedIds] = useState<string[]>(() => readJson(STORAGE.checks, []));

  const [category, setCategory] = useState<'Todas' | VaultCategory>('Todas');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [newCategory, setNewCategory] = useState<VaultCategory>('Propios');
  const [level, setLevel] = useState<EntryLevel>('frecuente');
  const [summary, setSummary] = useState('');
  const [code, setCode] = useState('');
  const [gotchasText, setGotchasText] = useState('');
  const [tagsText, setTagsText] = useState('');

  useEffect(() => writeJson(STORAGE.custom, customEntries), [customEntries]);
  useEffect(() => writeJson(STORAGE.favs, favIds), [favIds]);
  useEffect(() => writeJson(STORAGE.checks, checkedIds), [checkedIds]);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), 2600);
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1600);
    }
  };

  const allEntries = useMemo(() => [...customEntries, ...BUILTIN_ENTRIES], [customEntries]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (category !== 'Todas' && entry.category !== category) return false;
      if (onlyFavs && !favIds.includes(entry.id)) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.code.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q)) ||
        entry.gotchas.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [allEntries, category, favIds, onlyFavs, query]);

  const toggleFav = (id: string) => {
    setFavIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]));
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const deleteCustom = (id: string) => {
    setCustomEntries((prev) => prev.filter((item) => item.id !== id));
    setFavIds((prev) => prev.filter((item) => item !== id));
    flashNotice('Snippet eliminado.');
  };

  const handleAddEntry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) {
      flashNotice('Título y código son obligatorios.');
      return;
    }
    const entry: VaultEntry = {
      id: 'custom-' + Date.now(),
      title: title.trim(),
      category: newCategory,
      level,
      summary: summary.trim() || 'Snippet guardado manualmente.',
      code: code.trimEnd(),
      gotchas: gotchasText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      tags: tagsText
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      custom: true,
    };
    setCustomEntries((prev) => [entry, ...prev]);
    setTitle('');
    setSummary('');
    setCode('');
    setGotchasText('');
    setTagsText('');
    setTab('vault');
    setCategory('Todas');
    flashNotice('Snippet guardado en tu bóveda.');
  };

  const exportJson = () => {
    downloadFile(
      'megahub-boveda.json',
      JSON.stringify({ customEntries, favIds, checkedIds }, null, 2),
      'application/json'
    );
  };

  const exportMarkdown = () => {
    const blocks = allEntries.map((item) => {
      const gotchaMd = item.gotchas.map((g) => '- ' + g).join('\n');
      return [
        '## ' + item.title + ' (' + item.category + ' · ' + item.level + ')',
        '',
        item.summary,
        '',
        FENCE,
        item.code,
        FENCE,
        '',
        '**A tener en cuenta:**',
        gotchaMd,
        '',
      ].join('\n');
    });
    downloadFile(
      'megahub-boveda.md',
      '# Bóveda de Ingeniería\n\n' + blocks.join('\n---\n\n'),
      'text/markdown'
    );
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          customEntries?: unknown;
          favIds?: unknown;
          checkedIds?: unknown;
        };
        if (Array.isArray(parsed.customEntries)) {
          const valid = parsed.customEntries.filter(
            (x): x is VaultEntry =>
              typeof x === 'object' &&
              x !== null &&
              typeof (x as VaultEntry).id === 'string' &&
              typeof (x as VaultEntry).title === 'string' &&
              typeof (x as VaultEntry).code === 'string'
          );
          setCustomEntries(valid.map((v) => ({ ...v, custom: true })));
        }
        if (Array.isArray(parsed.favIds)) {
          setFavIds(parsed.favIds.filter((v): v is string => typeof v === 'string'));
        }
        if (Array.isArray(parsed.checkedIds)) {
          setCheckedIds(parsed.checkedIds.filter((v): v is string => typeof v === 'string'));
        }
        flashNotice('Copia importada correctamente.');
      } catch {
        flashNotice('El archivo JSON no tiene un formato válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const validChecksCount = checkedIds.filter((id) => PC_CHECKLIST.some((c) => c.id === id)).length;
  const checkPct = Math.round((validChecksCount / PC_CHECKLIST.length) * 100);

  return (
    <article className="web3-root">
      <header className="web3-header">
        <div>
          <p className="web3-kicker">MEGAHUB / 03 / EDITORIAL</p>
          <h1 className="web3-title">Bóveda de Ingeniería</h1>
          <p className="web3-sub">
            Snippets reales para copiar y pegar, errores habituales, checklist de puesta en marcha
            para tu futuro PC y espacio para guardar tus propios apuntes.
          </p>
        </div>

        <div className="web3-head-actions">
          <button className="web3-btn" onClick={exportMarkdown}>
            <Download size={12} />
            <span>.MD</span>
          </button>
          <button className="web3-btn" onClick={exportJson}>
            <Download size={12} />
            <span>Backup JSON</span>
          </button>
          <button className="web3-btn" onClick={() => fileRef.current?.click()}>
            <Upload size={12} />
            <span>Importar</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={handleImport}
          />
        </div>
      </header>

      {notice && <div className="web3-notice">{notice}</div>}

      <nav className="web3-tabs" aria-label="Secciones de la bóveda">
        <button className={'web3-tab' + (tab === 'vault' ? ' active' : '')} onClick={() => setTab('vault')}>
          Biblioteca ({allEntries.length})
        </button>
        <button className={'web3-tab' + (tab === 'checklist' ? ' active' : '')} onClick={() => setTab('checklist')}>
          Setup primer PC ({checkPct}%)
        </button>
        <button className={'web3-tab' + (tab === 'new' ? ' active' : '')} onClick={() => setTab('new')}>
          + Guardar snippet propio
        </button>
      </nav>

      {tab === 'vault' && (
        <>
          <div className="web3-toolbar">
            <div className="web3-pills">
              {(['Todas', ...VAULT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  className={'web3-pill' + (category === cat ? ' active' : '')}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
              <button
                className={'web3-pill' + (onlyFavs ? ' active' : '')}
                onClick={() => setOnlyFavs((v) => !v)}
              >
                <Bookmark size={11} fill={onlyFavs ? 'currentColor' : 'none'} />
                <span>Guardados ({favIds.length})</span>
              </button>
            </div>

            <div className="web3-search-wrap">
              <Search size={13} className="web3-search-icon" />
              <input
                className="web3-search"
                type="search"
                placeholder="Buscar comando, error, tag..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="web3-empty">Sin entradas que coincidan con el filtro</div>
          ) : (
            <section className="web3-grid">
              {filteredEntries.map((entry) => {
                const isFav = favIds.includes(entry.id);
                const isCopied = copiedKey === entry.id;
                return (
                  <div key={entry.id} className="web3-card">
                    <div className="web3-card-head">
                      <div>
                        <div className="web3-meta-line">
                          <span>{entry.category}</span>
                          <span className="web3-level" data-level={entry.level}>
                            {entry.level}
                          </span>
                          {entry.custom && <span>PROPIO</span>}
                        </div>
                        <h2 className="web3-card-title">{entry.title}</h2>
                      </div>

                      <div className="web3-icon-actions">
                        <button
                          className={'web3-icon-btn' + (isFav ? ' active' : '')}
                          onClick={() => toggleFav(entry.id)}
                          aria-label={isFav ? 'Quitar de guardados' : 'Guardar snippet'}
                        >
                          <Bookmark size={13} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        {entry.custom && (
                          <button
                            className="web3-icon-btn"
                            onClick={() => deleteCustom(entry.id)}
                            aria-label="Eliminar snippet propio"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="web3-card-summary">{entry.summary}</p>

                    <div className="web3-code-box">
                      <div className="web3-code-bar">
                        <span>CODE / CMD</span>
                        <button
                          className="web3-copy-inline"
                          onClick={() => handleCopy(entry.id, entry.code)}
                        >
                          {isCopied ? <Check size={11} /> : <Copy size={11} />}
                          <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                      <pre className="web3-pre">{entry.code}</pre>
                    </div>

                    {entry.gotchas.length > 0 && (
                      <div className="web3-gotchas">
                        <span className="web3-gotcha-label">
                          <AlertCircle size={11} />
                          <span>Cosas a tener en cuenta</span>
                        </span>
                        <ul>
                          {entry.gotchas.map((g, idx) => (
                            <li key={idx}>{g}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {entry.tags.length > 0 && (
                      <div className="web3-tags">
                        {entry.tags.map((tag) => (
                          <span key={tag} className="web3-tag">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}

      {tab === 'checklist' && (
        <>
          <div className="web3-progress-box">
            <div className="web3-progress-top">
              <span>Progreso de entorno de desarrollo</span>
              <span>{checkPct}% completado</span>
            </div>
            <div className="web3-track">
              <div className="web3-fill" style={{ width: checkPct + '%' }} />
            </div>
            <div>
              <button className="web3-btn" onClick={() => setCheckedIds([])}>
                <RotateCcw size={11} />
                <span>Reiniciar lista</span>
              </button>
            </div>
          </div>

          <section className="web3-check-list">
            {PC_CHECKLIST.map((item) => {
              const checked = checkedIds.includes(item.id);
              const isCopied = copiedKey === item.id;
              return (
                <div key={item.id} className="web3-check-row">
                  <button
                    className={'web3-checkbox' + (checked ? ' checked' : '')}
                    onClick={() => toggleCheck(item.id)}
                    aria-label={item.label}
                  >
                    {checked && <Check size={12} />}
                  </button>
                  <div>
                    <div className={'web3-check-title' + (checked ? ' done' : '')}>{item.label}</div>
                    <p className="web3-check-detail">{item.detail}</p>
                    {item.command && (
                      <div className="web3-check-cmd">
                        <code>{item.command}</code>
                        <button
                          className="web3-copy-inline"
                          onClick={() => handleCopy(item.id, item.command!)}
                        >
                          {isCopied ? <Check size={11} /> : <Copy size={11} />}
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="web3-tag">{item.group}</span>
                </div>
              );
            })}
          </section>
        </>
      )}

      {tab === 'new' && (
        <form className="web3-form" onSubmit={handleAddEntry}>
          <div className="web3-field full">
            <label className="web3-label" htmlFor="w3-title">Título</label>
            <input
              id="w3-title"
              className="web3-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Centrar modal con grid y backdrop"
            />
          </div>

          <div className="web3-field">
            <label className="web3-label" htmlFor="w3-cat">Categoría</label>
            <select
              id="w3-cat"
              className="web3-select"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as VaultCategory)}
            >
              {VAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="web3-field">
            <label className="web3-label" htmlFor="w3-lvl">Prioridad</label>
            <select
              id="w3-lvl"
              className="web3-select"
              value={level}
              onChange={(e) => setLevel(e.target.value as EntryLevel)}
            >
              <option value="esencial">Esencial</option>
              <option value="frecuente">Frecuente</option>
              <option value="critico">Crítico</option>
              <option value="debug">Debug</option>
            </select>
          </div>

          <div className="web3-field full">
            <label className="web3-label" htmlFor="w3-sum">Resumen</label>
            <input
              id="w3-sum"
              className="web3-input"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Para qué sirve en una línea..."
            />
          </div>

          <div className="web3-field full">
            <label className="web3-label" htmlFor="w3-code">Código / comando</label>
            <textarea
              id="w3-code"
              className="web3-textarea mono"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Pega aquí tu snippet..."
            />
          </div>

          <div className="web3-field full">
            <label className="web3-label" htmlFor="w3-got">Cosas a tener en cuenta (una por línea)</label>
            <textarea
              id="w3-got"
              className="web3-textarea"
              value={gotchasText}
              onChange={(e) => setGotchasText(e.target.value)}
              placeholder="Cuidado con..."
            />
          </div>

          <div className="web3-field full">
            <label className="web3-label" htmlFor="w3-tags">Etiquetas (separadas por comas)</label>
            <input
              id="w3-tags"
              className="web3-input"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="css, modal, acceso"
            />
          </div>

          <div className="web3-field full" style={{ flexDirection: 'row', gap: 8 }}>
            <button type="submit" className="web3-btn solid">
              <Plus size={13} />
              <span>Guardar en mi bóveda</span>
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

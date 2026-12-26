import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  GitFork,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  DEFAULT_PROFILE,
  fetchGhJson,
  formatAge,
  langColor,
  radarPolygon,
  safeHref,
  type CachedGhPayload,
  type CvProfile,
  type CvSkill,
  type GhEvent,
  type GhRepo,
  type GhUser,
} from './profile';
import './styles.css';

type TabId = 'cv' | 'github' | 'radar' | 'edit';

const CV_STORAGE = 'megahub:portfolio-cv:v2';
const CACHE_TTL_MS = 20 * 60 * 1000;
const CAN_EDIT_CV =
  new URLSearchParams(window.location.search).get('edit') === '1' ||
  window.location.hash.includes('edit=1') ||
  window.location.hostname === 'localhost';

const GROUP_COLORS: Record<CvSkill['group'], string> = {
  Frontend: '#5d98e8',
  Tooling: '#e86a33',
  Sistemas: '#e06c75',
  Ingeniería: '#35b59a',
};

function readProfile(): CvProfile {
  try {
    const raw = window.localStorage.getItem(CV_STORAGE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CvProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PROFILE.skills,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : DEFAULT_PROFILE.timeline,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PROFILE.projects,
      languagesSpoken: Array.isArray(parsed.languagesSpoken)
        ? parsed.languagesSpoken
        : DEFAULT_PROFILE.languagesSpoken,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function readGhCache(user: string): CachedGhPayload | null {
  try {
    const raw = window.localStorage.getItem('megahub:web8:gh:' + user.toLowerCase() + ':v1');
    return raw ? (JSON.parse(raw) as CachedGhPayload) : null;
  } catch {
    return null;
  }
}

function writeGhCache(user: string, payload: CachedGhPayload): void {
  try {
    window.localStorage.setItem('megahub:web8:gh:' + user.toLowerCase() + ':v1', JSON.stringify(payload));
  } catch {
    // Ignore storage errors.
  }
}

function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Web8Page() {
  const [tab, setTab] = useState<TabId>('cv');
  const [profile, setProfile] = useState<CvProfile>(() => readProfile());
  const [ghUserQuery, setGhUserQuery] = useState(profile.githubUser);
  const [ghData, setGhData] = useState<CachedGhPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [langFilter, setLangFilter] = useState('Todos');
  const [sortBy, setSortBy] = useState<'updated' | 'stars' | 'size'>('updated');
  const [repoQuery, setRepoQuery] = useState('');

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState(75);
  const [newSkillGroup, setNewSkillGroup] = useState<CvSkill['group']>('Frontend');

  const [tlPeriod, setTlPeriod] = useState('');
  const [tlTitle, setTlTitle] = useState('');
  const [tlOrg, setTlOrg] = useState('');
  const [tlDetail, setTlDetail] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CV_STORAGE, JSON.stringify(profile));
    } catch {
      // Ignore storage errors.
    }
  }, [profile]);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((c) => (c === msg ? null : c)), 2500);
  }, []);

  const loadGitHub = useCallback(async (target: string, force = false) => {
    const clean = target.trim();
    if (!clean) return;
    const cached = readGhCache(clean);
    if (!force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      setGhData(cached);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [user, repos, events] = await Promise.all([
        fetchGhJson<GhUser>('https://api.github.com/users/' + encodeURIComponent(clean)),
        fetchGhJson<GhRepo[]>('https://api.github.com/users/' + encodeURIComponent(clean) + '/repos?per_page=100&sort=updated'),
        fetchGhJson<GhEvent[]>('https://api.github.com/users/' + encodeURIComponent(clean) + '/events/public?per_page=100').catch(() => [] as GhEvent[]),
      ]);

      const topRepos = repos.filter((r) => !r.fork).slice(0, 12);
      const langBytes: Record<string, number> = {};
      let langFallback = false;

      const langResults = await Promise.all(
        topRepos.map((repo) =>
          fetchGhJson<Record<string, number>>(
            'https://api.github.com/repos/' + encodeURIComponent(user.login) + '/' + encodeURIComponent(repo.name) + '/languages'
          ).catch(() => null)
        )
      );

      langResults.forEach((res, idx) => {
        if (res) {
          for (const [lang, bytes] of Object.entries(res)) {
            langBytes[lang] = (langBytes[lang] ?? 0) + bytes;
          }
        } else {
          langFallback = true;
          const fl = topRepos[idx].language;
          if (fl) langBytes[fl] = (langBytes[fl] ?? 0) + Math.max(1, topRepos[idx].size * 1024);
        }
      });

      const payload: CachedGhPayload = {
        fetchedAt: Date.now(),
        user,
        repos,
        langBytes,
        events,
        langFallback,
      };
      writeGhCache(clean, payload);
      setGhData(payload);
    } catch (err) {
      if (cached) {
        setGhData(cached);
        setError((err instanceof Error ? err.message : 'Error de red') + ' Mostrando caché local.');
      } else {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar datos de GitHub.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGitHub(profile.githubUser, false);
  }, [loadGitHub, profile.githubUser]);

  const metrics = useMemo(() => {
    const own = ghData ? ghData.repos.filter((r) => !r.fork) : [];
    const stars = ghData ? ghData.repos.reduce((a, r) => a + r.stargazers_count, 0) : 0;
    const forks = ghData ? ghData.repos.reduce((a, r) => a + r.forks_count, 0) : 0;
    const totalBytes = ghData ? Object.values(ghData.langBytes).reduce((a, b) => a + b, 0) : 0;

    const languages = ghData
      ? Object.entries(ghData.langBytes)
          .sort((a, b) => b[1] - a[1])
          .map(([name, bytes]) => ({
            name,
            bytes,
            pct: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
            color: langColor(name),
          }))
      : [];

    const qualityRatio =
      own.length > 0
        ? own.reduce((sum, r) => {
            let q = 0;
            if (r.description) q += 1 / 3;
            if (r.license) q += 1 / 3;
            if (safeHref(r.homepage)) q += 1 / 3;
            return sum + q;
          }, 0) / own.length
        : 0;

    const today = new Date();
    const dayKeys: string[] = [];
    const countsByDay: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const key = new Date(today.getTime() - i * 86400000).toISOString().slice(0, 10);
      dayKeys.push(key);
      countsByDay[key] = 0;
    }
    if (ghData) {
      for (const ev of ghData.events) {
        const key = ev.created_at.slice(0, 10);
        if (key in countsByDay) countsByDay[key]++;
      }
    }
    const activity = dayKeys.map((day) => ({ day, count: countsByDay[day] }));
    const maxDay = Math.max(1, ...activity.map((a) => a.count));
    const activeDays = activity.filter((a) => a.count > 0).length;

    const ptsRepos = Math.min(25, own.length * 4);
    const ptsLangs = Math.min(20, languages.length * 4);
    const ptsCommunity = Math.min(20, stars * 4 + forks * 3 + (ghData?.user.followers ?? 0) * 2);
    const ptsQuality = Math.round(qualityRatio * 20);
    const ptsActivity = Math.min(15, activeDays * 2);
    const totalScore = ptsRepos + ptsLangs + ptsCommunity + ptsQuality + ptsActivity;

    const tier =
      totalScore >= 90 ? 'REFERENTE'
        : totalScore >= 75 ? 'AVANZADO'
          : totalScore >= 50 ? 'INGENIERO'
            : totalScore >= 25 ? 'BUILDER'
              : 'INICIO';

    const avgGroup = (g: CvSkill['group']) => {
      const list = profile.skills.filter((s) => s.group === g);
      return list.length > 0 ? Math.round(list.reduce((a, s) => a + s.level, 0) / list.length) : 40;
    };

    const radarAxes = [
      { label: 'Frontend', value: avgGroup('Frontend') },
      { label: 'TypeScript', value: profile.skills.find((s) => s.name.includes('TypeScript'))?.level ?? 75 },
      { label: 'CI/CD Git', value: avgGroup('Tooling') },
      { label: 'Sistemas', value: avgGroup('Sistemas') },
      { label: 'Electrónica', value: avgGroup('Ingeniería') },
      { label: 'Calidad Repo', value: Math.max(55, Math.round(qualityRatio * 100)) },
    ];

    const achievements = [
      { title: 'Primer Despliegue Live', desc: 'Repositorio con web pública en producción.', ok: own.some((r) => Boolean(safeHref(r.homepage))) },
      { title: 'Arquitectura Multi-Lenguaje', desc: 'Al menos 3 lenguajes detectados en GitHub.', ok: languages.length >= 3 },
      { title: 'Documentación & Licencia', desc: 'Repos propios con descripción y licencia abierta.', ok: own.some((r) => Boolean(r.description && r.license)) },
      { title: 'Portfolio Activo', desc: 'Actividad pública registrada en los últimos 30 días.', ok: activeDays >= 1 },
      { title: 'Suite Modular Completa', desc: 'Más de 5 proyectos integrados en el CV.', ok: profile.projects.length >= 5 },
      { title: 'Reconocimiento', desc: 'Al menos 1 estrella o seguidor en GitHub.', ok: stars >= 1 || (ghData?.user.followers ?? 0) >= 1 },
    ];

    return {
      stars,
      forks,
      languages,
      activity,
      maxDay,
      activeDays,
      totalScore,
      tier,
      radarAxes,
      achievements,
      breakdown: [
        { label: 'Repos propios', pts: ptsRepos, max: 25, color: '#e86a33' },
        { label: 'Calidad (desc + licencia + web)', pts: ptsQuality, max: 20, color: '#35b59a' },
        { label: 'Diversidad de lenguajes', pts: ptsLangs, max: 20, color: '#5d98e8' },
        { label: 'Comunidad (stars/forks/followers)', pts: ptsCommunity, max: 20, color: '#e4b04a' },
        { label: 'Actividad últimos 30 días', pts: ptsActivity, max: 15, color: '#9bb55b' },
      ],
    };
  }, [ghData, profile.projects.length, profile.skills]);

  const repoLanguages = useMemo(() => {
    if (!ghData) return [];
    return Array.from(new Set(ghData.repos.map((r) => r.language).filter((l): l is string => Boolean(l)))).sort();
  }, [ghData]);

  const visibleRepos = useMemo(() => {
    if (!ghData) return [];
    const q = repoQuery.trim().toLowerCase();
    const filtered = ghData.repos.filter((r) => {
      if (langFilter !== 'Todos' && r.language !== langFilter) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || (r.description ?? '').toLowerCase().includes(q);
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'stars') return b.stargazers_count - a.stargazers_count;
      if (sortBy === 'size') return b.size - a.size;
      return b.pushed_at.localeCompare(a.pushed_at);
    });
  }, [ghData, langFilter, repoQuery, sortBy]);

  const emailHref = profile.email.trim() ? safeHref('mailto:' + profile.email.trim()) : null;
  const linkedinHref = safeHref(profile.linkedin);
  const websiteHref = safeHref(profile.website);

  const addSkill = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setProfile((p) => ({
      ...p,
      skills: [...p.skills, { name: newSkillName.trim(), level: newSkillLevel, group: newSkillGroup }],
    }));
    setNewSkillName('');
    flash('Habilidad añadida.');
  };

  const addTimeline = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!tlPeriod.trim() || !tlTitle.trim()) return;
    setProfile((p) => ({
      ...p,
      timeline: [
        { id: 'tl-' + Date.now(), period: tlPeriod.trim(), title: tlTitle.trim(), org: tlOrg.trim() || 'Proyecto personal', detail: tlDetail.trim() },
        ...p.timeline,
      ],
    }));
    setTlPeriod(''); setTlTitle(''); setTlOrg(''); setTlDetail('');
    flash('Hito añadido a tu trayectoria.');
  };

  const importCv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CvProfile>;
        setProfile((prev) => ({
          ...prev,
          ...parsed,
          skills: Array.isArray(parsed.skills) ? parsed.skills : prev.skills,
          timeline: Array.isArray(parsed.timeline) ? parsed.timeline : prev.timeline,
          projects: Array.isArray(parsed.projects) ? parsed.projects : prev.projects,
        }));
        flash('CV importado.');
      } catch {
        flash('Archivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <article className="web8-root">
      <header className="web8-header">
        {ghData ? (
          <img className="web8-avatar" src={ghData.user.avatar_url} alt={profile.fullName} />
        ) : (
          <div className="web8-avatar" />
        )}

        <div>
          <p className="web8-kicker">MEGAHUB / 08 / CURRÍCULUM &amp; PORTFOLIO</p>
          <h1 className="web8-title">{profile.fullName}</h1>
          <p className="web8-headline">{profile.headline}</p>
          <div className="web8-meta-strip">
            <span className="web8-avail">{profile.availability}</span>
            <span>{profile.location}</span>
            <span>@{profile.githubUser}</span>
            {emailHref && <a href={emailHref} style={{ color: 'var(--accent-cobalt)' }}>{profile.email}</a>}
            {linkedinHref && <a href={linkedinHref} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cobalt)' }}>LinkedIn</a>}
            {websiteHref && <a href={websiteHref} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cobalt)' }}>Web</a>}
          </div>
        </div>

        <div className="web8-head-actions web8-no-print">
          <div className="web8-btn-row">
            <button className="web8-btn solid" onClick={() => window.print()}>
              <Printer size={12} /><span>PDF / Imprimir</span>
            </button>
            <button className="web8-btn" disabled={loading} onClick={() => void loadGitHub(profile.githubUser, true)}>
              <RefreshCw size={12} /><span>Sync GitHub</span>
            </button>
            {ghData && (
              <a className="web8-btn" href={ghData.user.html_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={12} /><span>GitHub</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {notice && <div className="web8-notice web8-no-print">{notice}</div>}
      {error && <div className="web8-error web8-no-print">{error}</div>}

      <nav className="web8-tabs web8-no-print" aria-label="Secciones del CV">
        {(
          [
            ['cv', 'CV & Perfil'],
            ['github', 'GitHub en Vivo'],
            ['radar', 'Radar & Logros'],
            ...(CAN_EDIT_CV ? [['edit', 'Editar mi CV'] as [TabId, string]] : []),
          ] as [TabId, string][]
        ).map(([id, label]) => (
          <button key={id} className={'web8-tab' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'cv' && (
        <>
          <section className="web8-kpi-grid" aria-label="Resumen profesional">
            <div className="web8-kpi"><span className="web8-kpi-k">Proyectos Hub</span><span className="web8-kpi-v" style={{ color: 'var(--accent-signal)' }}>{profile.projects.length}</span></div>
            <div className="web8-kpi"><span className="web8-kpi-k">Repos GitHub</span><span className="web8-kpi-v" style={{ color: 'var(--accent-cobalt)' }}>{ghData?.user.public_repos ?? '—'}</span></div>
            <div className="web8-kpi"><span className="web8-kpi-k"><Star size={11} />Estrellas</span><span className="web8-kpi-v" style={{ color: 'var(--accent-amber)' }}>{metrics.stars}</span></div>
            <div className="web8-kpi"><span className="web8-kpi-k">Score GitHub</span><span className="web8-kpi-v" style={{ color: 'var(--accent-teal)' }}>{metrics.totalScore}/100</span></div>
            <div className="web8-kpi"><span className="web8-kpi-k">En GitHub</span><span className="web8-kpi-v" style={{ color: 'var(--accent-olive)' }}>{ghData ? formatAge(ghData.user.created_at) : '—'}</span></div>
          </section>

          <section className="web8-cv-grid">
            <div className="web8-col">
              <div className="web8-panel">
                <div className="web8-panel-head"><span>Perfil profesional</span></div>
                <p className="web8-summary">{profile.summary}</p>
              </div>

              <div className="web8-panel">
                <div className="web8-panel-head"><span>Trayectoria e hitos</span></div>
                <div className="web8-timeline">
                  {profile.timeline.map((item) => (
                    <div key={item.id} className="web8-tl-item">
                      <span className="web8-tl-dot" />
                      <span className="web8-tl-period">{item.period}</span>
                      <strong className="web8-tl-title">{item.title}</strong>
                      <span className="web8-tl-org">{item.org}</span>
                      <p className="web8-tl-detail">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="web8-panel">
                <div className="web8-panel-head"><span>Proyectos verificables en producción</span><span>{profile.projects.length}</span></div>
                <div className="web8-proj-grid">
                  {profile.projects.map((p) => {
                    const href = safeHref(p.href) ?? '../../index.html';
                    return (
                      <div key={p.id} className="web8-proj-card">
                        <div className="web8-proj-top"><span>{p.code} · {p.role}</span><ExternalLink size={11} /></div>
                        <a className="web8-proj-title" href={href} target="_blank" rel="noopener noreferrer">{p.name}</a>
                        <p className="web8-proj-desc">{p.summary}</p>
                        <span className="web8-proj-impact">{p.impact}</span>
                        <div className="web8-tags">{p.stack.map((t) => <span key={t} className="web8-tag">{t}</span>)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="web8-col">
              <div className="web8-panel">
                <div className="web8-panel-head"><span>Competencias técnicas</span><span>Dominio</span></div>
                <div className="web8-bars">
                  {profile.skills.map((s) => (
                    <div key={s.name} className="web8-bar-row">
                      <div className="web8-bar-top">
                        <span>{s.name}</span>
                        <strong>{s.level}%</strong>
                      </div>
                      <div className="web8-track">
                        <div className="web8-fill" style={{ width: s.level + '%', background: GROUP_COLORS[s.group] }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="web8-panel">
                <div className="web8-panel-head"><span>Distribución real de código (GitHub)</span></div>
                {metrics.languages.length === 0 ? (
                  <p className="web8-summary">Sincronizando lenguajes de @{profile.githubUser}...</p>
                ) : (
                  <>
                    <div className="web8-lang-strip">
                      {metrics.languages.map((l) => (
                        <div key={l.name} title={l.name + ' ' + l.pct.toFixed(1) + '%'} style={{ width: l.pct + '%', background: l.color }} />
                      ))}
                    </div>
                    <div className="web8-bars">
                      {metrics.languages.slice(0, 6).map((l) => (
                        <div key={l.name} className="web8-bar-row">
                          <div className="web8-bar-top">
                            <span><span className="web8-lang-dot" style={{ background: l.color }} />{l.name}</span>
                            <strong>{l.pct.toFixed(1)}%</strong>
                          </div>
                          <div className="web8-track"><div className="web8-fill" style={{ width: Math.max(2, l.pct) + '%', background: l.color }} /></div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="web8-panel">
                <div className="web8-panel-head"><span>Idiomas</span></div>
                <div className="web8-tags" style={{ gap: 6 }}>
                  {profile.languagesSpoken.map((lang) => (
                    <span key={lang} className="web8-tag" style={{ fontSize: 11, padding: '4px 8px', color: 'var(--text-primary)' }}>{lang}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {tab === 'github' && (
        <>
          <div className="web8-panel" style={{ border: '1px solid var(--border-default)' }}>
            <div className="web8-panel-head">
              <span>Consultar usuario de GitHub</span>
              <form
                style={{ display: 'flex', gap: 6 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  void loadGitHub(ghUserQuery, false);
                }}
              >
                <input className="web8-input" value={ghUserQuery} onChange={(e) => setGhUserQuery(e.target.value)} aria-label="Usuario de GitHub" />
                <button type="submit" className="web8-btn solid"><Search size={12} /><span>Buscar</span></button>
              </form>
            </div>

            {ghData && (
              <div className="web8-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                <div className="web8-kpi"><span className="web8-kpi-k">Repos</span><span className="web8-kpi-v" style={{ color: 'var(--accent-signal)' }}>{ghData.user.public_repos}</span></div>
                <div className="web8-kpi"><span className="web8-kpi-k"><Star size={11} />Estrellas</span><span className="web8-kpi-v" style={{ color: 'var(--accent-amber)' }}>{metrics.stars}</span></div>
                <div className="web8-kpi"><span className="web8-kpi-k"><GitFork size={11} />Forks</span><span className="web8-kpi-v" style={{ color: 'var(--accent-cobalt)' }}>{metrics.forks}</span></div>
                <div className="web8-kpi"><span className="web8-kpi-k"><Users size={11} />Seguidores</span><span className="web8-kpi-v" style={{ color: 'var(--accent-teal)' }}>{ghData.user.followers}</span></div>
              </div>
            )}
          </div>

          <section className="web8-split">
            <div className="web8-panel">
              <div className="web8-panel-head"><span>Portfolio Score (fórmula abierta)</span><span>0–100 PTS</span></div>
              <div className="web8-score-hero">
                <div className="web8-score-num">{metrics.totalScore}<span style={{ fontSize: 18, color: 'var(--text-muted)' }}>/100</span></div>
                <span className="web8-score-tier">{metrics.tier}</span>
              </div>
              <div className="web8-bars">
                {metrics.breakdown.map((b) => (
                  <div key={b.label} className="web8-bar-row">
                    <div className="web8-bar-top"><span>{b.label}</span><strong>{b.pts} / {b.max}</strong></div>
                    <div className="web8-track"><div className="web8-fill" style={{ width: Math.round((b.pts / b.max) * 100) + '%', background: b.color }} /></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="web8-panel">
              <div className="web8-panel-head"><span>Actividad pública (30 días)</span><span>{metrics.activeDays} días activos</span></div>
              <div className="web8-activity">
                {metrics.activity.map((d) => (
                  <div
                    key={d.day}
                    className={'web8-act-col' + (d.count > 0 ? ' on' : '')}
                    title={d.day + ': ' + d.count + ' evento(s)'}
                    style={{ height: d.count > 0 ? Math.max(18, Math.round((d.count / metrics.maxDay) * 100)) + '%' : '10%' }}
                  />
                ))}
              </div>
              <div className="web8-act-legend">
                <span>{metrics.activity[0]?.day}</span>
                <span>Hoy ({metrics.activity[metrics.activity.length - 1]?.day})</span>
              </div>
            </div>
          </section>

          <div className="web8-btn-row" style={{ justifyContent: 'space-between' }}>
            <div className="web8-btn-row">
              {['Todos', ...repoLanguages].map((l) => (
                <button key={l} className={'web8-btn' + (langFilter === l ? ' solid' : '')} onClick={() => setLangFilter(l)}>{l}</button>
              ))}
            </div>
            <div className="web8-btn-row">
              <input className="web8-input" type="search" placeholder="Filtrar repos..." value={repoQuery} onChange={(e) => setRepoQuery(e.target.value)} />
              <select className="web8-select" aria-label="Ordenar repositorios" value={sortBy} onChange={(e) => setSortBy(e.target.value as 'updated' | 'stars' | 'size')}>
                <option value="updated">Recientes</option>
                <option value="stars">Estrellas</option>
                <option value="size">Tamaño</option>
              </select>
            </div>
          </div>

          {visibleRepos.length === 0 ? (
            <div className="web8-empty">Sin repositorios que coincidan</div>
          ) : (
            <section className="web8-repo-grid">
              {visibleRepos.map((repo) => {
                const live = safeHref(repo.homepage);
                return (
                  <div key={repo.id} className="web8-repo-card">
                    <div className="web8-proj-top">
                      <a className="web8-proj-title" href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                      {live && <a className="web8-btn" style={{ height: 24, padding: '0 7px' }} href={live} target="_blank" rel="noopener noreferrer"><ExternalLink size={10} /><span>Live</span></a>}
                    </div>
                    <p className="web8-proj-desc">{repo.description || 'Sin descripción.'}</p>
                    <div className="web8-meta-strip" style={{ marginTop: 'auto' }}>
                      {repo.language && <span><span className="web8-lang-dot" style={{ background: langColor(repo.language) }} />{repo.language}</span>}
                      <span>★ {repo.stargazers_count}</span>
                      <span>⑂ {repo.forks_count}</span>
                      <span>{repo.size} KB</span>
                      <span>{repo.license?.spdx_id || 'SIN LIC.'}</span>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}

      {tab === 'radar' && (
        <section className="web8-split">
          <div className="web8-panel">
            <div className="web8-panel-head"><span>Radar de perfil técnico (6 ejes)</span></div>
            <div style={{ display: 'grid', placeItems: 'center', padding: 12 }}>
              <svg viewBox="0 0 320 280" width="100%" height="260" aria-label="Radar de competencias">
                {[25, 50, 75, 100].map((lvl) => (
                  <polygon
                    key={lvl}
                    points={radarPolygon([lvl, lvl, lvl, lvl, lvl, lvl], 160, 140, 94)}
                    fill="none"
                    stroke="#2d3543"
                    strokeWidth="1"
                  />
                ))}
                {metrics.radarAxes.map((ax, idx) => {
                  const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 6;
                  const lx = 160 + 114 * Math.cos(ang);
                  const ly = 140 + 114 * Math.sin(ang);
                  return (
                    <g key={ax.label}>
                      <line x1="160" y1="140" x2={(160 + 94 * Math.cos(ang)).toFixed(1)} y2={(140 + 94 * Math.sin(ang)).toFixed(1)} stroke="#202733" />
                      <text x={lx.toFixed(1)} y={ly.toFixed(1)} textAnchor="middle" dominantBaseline="middle" fill="#a7b0be" fontSize="10" fontFamily="monospace">
                        {ax.label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={radarPolygon(metrics.radarAxes.map((a) => a.value), 160, 140, 94)}
                  fill="rgba(232, 106, 51, 0.24)"
                  stroke="#e86a33"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          <div className="web8-panel">
            <div className="web8-panel-head"><span>Logros verificables</span><span><Award size={12} /></span></div>
            <div className="web8-badges-grid">
              {metrics.achievements.map((a) => (
                <div key={a.title} className={'web8-ach' + (a.ok ? ' unlocked' : '')}>
                  <span className="web8-kicker" style={{ margin: 0, color: a.ok ? 'var(--accent-teal)' : 'var(--text-muted)' }}>
                    {a.ok ? 'DESBLOQUEADO' : 'PENDIENTE'}
                  </span>
                  <strong>{a.title}</strong>
                  <span>{a.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {CAN_EDIT_CV && tab === 'edit' && (
        <div className="web8-col">
          <div className="web8-panel">
            <div className="web8-panel-head">
              <span>Datos personales del CV (autoguardado local)</span>
              <div className="web8-btn-row">
                <button className="web8-btn" onClick={() => downloadJson('cv-iker-caralt.json', profile)}><Download size={11} /><span>Exportar JSON</span></button>
                <button className="web8-btn" onClick={() => fileRef.current?.click()}><Upload size={11} /><span>Importar</span></button>
                <button className="web8-btn" onClick={() => { setProfile(DEFAULT_PROFILE); flash('Plantilla restaurada.'); }}><RotateCcw size={11} /><span>Restablecer</span></button>
                <input ref={fileRef} type="file" accept="application/json" hidden onChange={importCv} />
              </div>
            </div>

            <div className="web8-form">
              <div className="web8-field"><label className="web8-label" htmlFor="cv-name">Nombre completo</label><input id="cv-name" className="web8-input" value={profile.fullName} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} /></div>
              <div className="web8-field"><label className="web8-label" htmlFor="cv-role">Titular profesional</label><input id="cv-role" className="web8-input" value={profile.headline} onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))} /></div>
              <div className="web8-field"><label className="web8-label" htmlFor="cv-loc">Ubicación</label><input id="cv-loc" className="web8-input" value={profile.location} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} /></div>
              <div className="web8-field"><label className="web8-label" htmlFor="cv-avail">Disponibilidad</label><input id="cv-avail" className="web8-input" value={profile.availability} onChange={(e) => setProfile((p) => ({ ...p, availability: e.target.value }))} /></div>
              <div className="web8-field"><label className="web8-label" htmlFor="cv-mail">Email</label><input id="cv-mail" className="web8-input" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} placeholder="tu@correo.com" /></div>
              <div className="web8-field"><label className="web8-label" htmlFor="cv-li">LinkedIn URL</label><input id="cv-li" className="web8-input" value={profile.linkedin} onChange={(e) => setProfile((p) => ({ ...p, linkedin: e.target.value }))} placeholder="https://linkedin.com/in/..." /></div>
              <div className="web8-field full"><label className="web8-label" htmlFor="cv-sum">Resumen profesional</label><textarea id="cv-sum" className="web8-textarea" value={profile.summary} onChange={(e) => setProfile((p) => ({ ...p, summary: e.target.value }))} /></div>
            </div>
          </div>

          <section className="web8-split">
            <form className="web8-panel" onSubmit={addSkill}>
              <div className="web8-panel-head"><span>Añadir o ajustar habilidades</span></div>
              <div className="web8-form">
                <div className="web8-field"><label className="web8-label" htmlFor="cv-skn">Habilidad</label><input id="cv-skn" className="web8-input" value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} placeholder="Ej: Node.js / Docker" /></div>
                <div className="web8-field"><label className="web8-label" htmlFor="cv-skg">Grupo</label><select id="cv-skg" className="web8-select" value={newSkillGroup} onChange={(e) => setNewSkillGroup(e.target.value as CvSkill['group'])}><option value="Frontend">Frontend</option><option value="Sistemas">Sistemas</option><option value="Tooling">Tooling</option><option value="Ingeniería">Ingeniería</option></select></div>
                <div className="web8-field full"><label className="web8-label" htmlFor="cv-skl">Nivel: {newSkillLevel}%</label><input id="cv-skl" type="range" min={10} max={100} value={newSkillLevel} onChange={(e) => setNewSkillLevel(Number(e.target.value))} /></div>
              </div>
              <button type="submit" className="web8-btn solid" style={{ width: 'fit-content' }}><Plus size={12} /><span>Añadir habilidad</span></button>
              <div className="web8-btn-row">
                {profile.skills.map((s) => (
                  <button key={s.name} type="button" className="web8-btn" onClick={() => setProfile((p) => ({ ...p, skills: p.skills.filter((x) => x.name !== s.name) }))}>
                    <span>{s.name} ({s.level}%)</span><Trash2 size={10} />
                  </button>
                ))}
              </div>
            </form>

            <form className="web8-panel" onSubmit={addTimeline}>
              <div className="web8-panel-head"><span>Añadir hito o formación</span></div>
              <div className="web8-form">
                <div className="web8-field"><label className="web8-label" htmlFor="cv-tp">Periodo</label><input id="cv-tp" className="web8-input" value={tlPeriod} onChange={(e) => setTlPeriod(e.target.value)} placeholder="2026–2027" /></div>
                <div className="web8-field"><label className="web8-label" htmlFor="cv-to">Centro / Organización</label><input id="cv-to" className="web8-input" value={tlOrg} onChange={(e) => setTlOrg(e.target.value)} /></div>
                <div className="web8-field full"><label className="web8-label" htmlFor="cv-tt">Título</label><input id="cv-tt" className="web8-input" value={tlTitle} onChange={(e) => setTlTitle(e.target.value)} /></div>
                <div className="web8-field full"><label className="web8-label" htmlFor="cv-td">Descripción</label><textarea id="cv-td" className="web8-textarea" value={tlDetail} onChange={(e) => setTlDetail(e.target.value)} /></div>
              </div>
              <button type="submit" className="web8-btn solid" style={{ width: 'fit-content' }}><Plus size={12} /><span>Añadir hito</span></button>
              <div className="web8-btn-row">
                {profile.timeline.map((item) => (
                  <button key={item.id} type="button" className="web8-btn" onClick={() => setProfile((p) => ({ ...p, timeline: p.timeline.filter((x) => x.id !== item.id) }))}>
                    <span>{item.period}: {item.title.slice(0, 22)}</span><Trash2 size={10} />
                  </button>
                ))}
              </div>
            </form>
          </section>
        </div>
      )}
    </article>
  );
}

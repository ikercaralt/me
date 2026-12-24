import './styles.css';

export default function Web35Page() {
  return (
    <article className="web35-root">
      <header className="web35-header">
        <div>
          <p className="web35-kicker">MEGAHUB / 35 / Datos</p>
          <h1 className="web35-title">Módulo de Búsqueda</h1>
          <p className="web35-desc">Espacio modular web35 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web35-grid" aria-label="Ficha técnica">
        <div className="web35-cell">
          <span className="web35-label">Módulo</span>
          <span className="web35-value mono">web35</span>
        </div>
        <div className="web35-cell">
          <span className="web35-label">Categoría</span>
          <span className="web35-value">Datos</span>
        </div>
        <div className="web35-cell">
          <span className="web35-label">Actualización</span>
          <span className="web35-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web35-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web35/src/index.tsx</code> con
          estilos aislados en <code>./web35/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

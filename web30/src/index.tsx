import './styles.css';

export default function Web30Page() {
  return (
    <article className="web30-root">
      <header className="web30-header">
        <div>
          <p className="web30-kicker">MEGAHUB / 30 / Laboratorio</p>
          <h1 className="web30-title">Cronograma Anual</h1>
          <p className="web30-desc">Espacio modular web30 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web30-grid" aria-label="Ficha técnica">
        <div className="web30-cell">
          <span className="web30-label">Módulo</span>
          <span className="web30-value mono">web30</span>
        </div>
        <div className="web30-cell">
          <span className="web30-label">Categoría</span>
          <span className="web30-value">Laboratorio</span>
        </div>
        <div className="web30-cell">
          <span className="web30-label">Actualización</span>
          <span className="web30-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web30-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web30/src/index.tsx</code> con
          estilos aislados en <code>./web30/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

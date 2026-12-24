import './styles.css';

export default function Web4Page() {
  return (
    <article className="web4-root">
      <header className="web4-header">
        <div>
          <p className="web4-kicker">MEGAHUB / 04 / Herramientas</p>
          <h1 className="web4-title">Índice de Datos</h1>
          <p className="web4-desc">Espacio modular web4 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web4-grid" aria-label="Ficha técnica">
        <div className="web4-cell">
          <span className="web4-label">Módulo</span>
          <span className="web4-value mono">web4</span>
        </div>
        <div className="web4-cell">
          <span className="web4-label">Categoría</span>
          <span className="web4-value">Herramientas</span>
        </div>
        <div className="web4-cell">
          <span className="web4-label">Actualización</span>
          <span className="web4-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web4-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web4/src/index.tsx</code> con
          estilos aislados en <code>./web4/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

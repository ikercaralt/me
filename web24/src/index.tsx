import './styles.css';

export default function Web24Page() {
  return (
    <article className="web24-root">
      <header className="web24-header">
        <div>
          <p className="web24-kicker">MEGAHUB / 24 / Operaciones</p>
          <h1 className="web24-title">Flujo de Trabajo</h1>
          <p className="web24-desc">Espacio modular web24 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web24-grid" aria-label="Ficha técnica">
        <div className="web24-cell">
          <span className="web24-label">Módulo</span>
          <span className="web24-value mono">web24</span>
        </div>
        <div className="web24-cell">
          <span className="web24-label">Categoría</span>
          <span className="web24-value">Operaciones</span>
        </div>
        <div className="web24-cell">
          <span className="web24-label">Actualización</span>
          <span className="web24-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web24-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web24/src/index.tsx</code> con
          estilos aislados en <code>./web24/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

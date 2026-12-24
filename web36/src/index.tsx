import './styles.css';

export default function Web36Page() {
  return (
    <article className="web36-root">
      <header className="web36-header">
        <div>
          <p className="web36-kicker">MEGAHUB / 36 / Herramientas</p>
          <h1 className="web36-title">Inventario Técnico</h1>
          <p className="web36-desc">Espacio modular web36 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web36-grid" aria-label="Ficha técnica">
        <div className="web36-cell">
          <span className="web36-label">Módulo</span>
          <span className="web36-value mono">web36</span>
        </div>
        <div className="web36-cell">
          <span className="web36-label">Categoría</span>
          <span className="web36-value">Herramientas</span>
        </div>
        <div className="web36-cell">
          <span className="web36-label">Actualización</span>
          <span className="web36-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web36-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web36/src/index.tsx</code> con
          estilos aislados en <code>./web36/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

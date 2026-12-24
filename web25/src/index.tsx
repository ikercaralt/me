import './styles.css';

export default function Web25Page() {
  return (
    <article className="web25-root">
      <header className="web25-header">
        <div>
          <p className="web25-kicker">MEGAHUB / 25 / Sistemas</p>
          <h1 className="web25-title">Registro de Cambios</h1>
          <p className="web25-desc">Espacio modular web25 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web25-grid" aria-label="Ficha técnica">
        <div className="web25-cell">
          <span className="web25-label">Módulo</span>
          <span className="web25-value mono">web25</span>
        </div>
        <div className="web25-cell">
          <span className="web25-label">Categoría</span>
          <span className="web25-value">Sistemas</span>
        </div>
        <div className="web25-cell">
          <span className="web25-label">Actualización</span>
          <span className="web25-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web25-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web25/src/index.tsx</code> con
          estilos aislados en <code>./web25/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

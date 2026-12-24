import './styles.css';

export default function Web16Page() {
  return (
    <article className="web16-root">
      <header className="web16-header">
        <div>
          <p className="web16-kicker">MEGAHUB / 16 / Operaciones</p>
          <h1 className="web16-title">Gestor de Proyectos</h1>
          <p className="web16-desc">Espacio modular web16 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web16-grid" aria-label="Ficha técnica">
        <div className="web16-cell">
          <span className="web16-label">Módulo</span>
          <span className="web16-value mono">web16</span>
        </div>
        <div className="web16-cell">
          <span className="web16-label">Categoría</span>
          <span className="web16-value">Operaciones</span>
        </div>
        <div className="web16-cell">
          <span className="web16-label">Actualización</span>
          <span className="web16-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web16-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web16/src/index.tsx</code> con
          estilos aislados en <code>./web16/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

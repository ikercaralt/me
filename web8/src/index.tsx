import './styles.css';

export default function Web8Page() {
  return (
    <article className="web8-root">
      <header className="web8-header">
        <div>
          <p className="web8-kicker">MEGAHUB / 08 / Operaciones</p>
          <h1 className="web8-title">Monitor de Tareas</h1>
          <p className="web8-desc">Espacio modular web8 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web8-grid" aria-label="Ficha técnica">
        <div className="web8-cell">
          <span className="web8-label">Módulo</span>
          <span className="web8-value mono">web8</span>
        </div>
        <div className="web8-cell">
          <span className="web8-label">Categoría</span>
          <span className="web8-value">Operaciones</span>
        </div>
        <div className="web8-cell">
          <span className="web8-label">Actualización</span>
          <span className="web8-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web8-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web8/src/index.tsx</code> con
          estilos aislados en <code>./web8/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

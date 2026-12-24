import './styles.css';

export default function Web23Page() {
  return (
    <article className="web23-root">
      <header className="web23-header">
        <div>
          <p className="web23-kicker">MEGAHUB / 23 / Diseño</p>
          <h1 className="web23-title">Archivo Fotográfico</h1>
          <p className="web23-desc">Espacio modular web23 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web23-grid" aria-label="Ficha técnica">
        <div className="web23-cell">
          <span className="web23-label">Módulo</span>
          <span className="web23-value mono">web23</span>
        </div>
        <div className="web23-cell">
          <span className="web23-label">Categoría</span>
          <span className="web23-value">Diseño</span>
        </div>
        <div className="web23-cell">
          <span className="web23-label">Actualización</span>
          <span className="web23-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web23-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web23/src/index.tsx</code> con
          estilos aislados en <code>./web23/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

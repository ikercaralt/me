import './styles.css';

export default function Web31Page() {
  return (
    <article className="web31-root">
      <header className="web31-header">
        <div>
          <p className="web31-kicker">MEGAHUB / 31 / Diseño</p>
          <h1 className="web31-title">Índice de Fuentes</h1>
          <p className="web31-desc">Espacio modular web31 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web31-grid" aria-label="Ficha técnica">
        <div className="web31-cell">
          <span className="web31-label">Módulo</span>
          <span className="web31-value mono">web31</span>
        </div>
        <div className="web31-cell">
          <span className="web31-label">Categoría</span>
          <span className="web31-value">Diseño</span>
        </div>
        <div className="web31-cell">
          <span className="web31-label">Actualización</span>
          <span className="web31-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web31-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web31/src/index.tsx</code> con
          estilos aislados en <code>./web31/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

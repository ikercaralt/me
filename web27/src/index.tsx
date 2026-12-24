import './styles.css';

export default function Web27Page() {
  return (
    <article className="web27-root">
      <header className="web27-header">
        <div>
          <p className="web27-kicker">MEGAHUB / 27 / Datos</p>
          <h1 className="web27-title">Panel Analítico</h1>
          <p className="web27-desc">Espacio modular web27 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web27-grid" aria-label="Ficha técnica">
        <div className="web27-cell">
          <span className="web27-label">Módulo</span>
          <span className="web27-value mono">web27</span>
        </div>
        <div className="web27-cell">
          <span className="web27-label">Categoría</span>
          <span className="web27-value">Datos</span>
        </div>
        <div className="web27-cell">
          <span className="web27-label">Actualización</span>
          <span className="web27-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web27-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web27/src/index.tsx</code> con
          estilos aislados en <code>./web27/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

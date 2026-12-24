import './styles.css';

export default function Web10Page() {
  return (
    <article className="web10-root">
      <header className="web10-header">
        <div>
          <p className="web10-kicker">MEGAHUB / 10 / Editorial</p>
          <h1 className="web10-title">Laboratorio Grid</h1>
          <p className="web10-desc">Espacio modular web10 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web10-grid" aria-label="Ficha técnica">
        <div className="web10-cell">
          <span className="web10-label">Módulo</span>
          <span className="web10-value mono">web10</span>
        </div>
        <div className="web10-cell">
          <span className="web10-label">Categoría</span>
          <span className="web10-value">Editorial</span>
        </div>
        <div className="web10-cell">
          <span className="web10-label">Actualización</span>
          <span className="web10-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web10-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web10/src/index.tsx</code> con
          estilos aislados en <code>./web10/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

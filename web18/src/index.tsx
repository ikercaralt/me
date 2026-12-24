import './styles.css';

export default function Web18Page() {
  return (
    <article className="web18-root">
      <header className="web18-header">
        <div>
          <p className="web18-kicker">MEGAHUB / 18 / Editorial</p>
          <h1 className="web18-title">Biblioteca UI</h1>
          <p className="web18-desc">Espacio modular web18 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web18-grid" aria-label="Ficha técnica">
        <div className="web18-cell">
          <span className="web18-label">Módulo</span>
          <span className="web18-value mono">web18</span>
        </div>
        <div className="web18-cell">
          <span className="web18-label">Categoría</span>
          <span className="web18-value">Editorial</span>
        </div>
        <div className="web18-cell">
          <span className="web18-label">Actualización</span>
          <span className="web18-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web18-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web18/src/index.tsx</code> con
          estilos aislados en <code>./web18/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

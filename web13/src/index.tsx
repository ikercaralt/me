import './styles.css';

export default function Web13Page() {
  return (
    <article className="web13-root">
      <header className="web13-header">
        <div>
          <p className="web13-kicker">MEGAHUB / 13 / Archivo</p>
          <h1 className="web13-title">Plantillas Suizas</h1>
          <p className="web13-desc">Espacio modular web13 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web13-grid" aria-label="Ficha técnica">
        <div className="web13-cell">
          <span className="web13-label">Módulo</span>
          <span className="web13-value mono">web13</span>
        </div>
        <div className="web13-cell">
          <span className="web13-label">Categoría</span>
          <span className="web13-value">Archivo</span>
        </div>
        <div className="web13-cell">
          <span className="web13-label">Actualización</span>
          <span className="web13-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web13-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web13/src/index.tsx</code> con
          estilos aislados en <code>./web13/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

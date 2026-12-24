import './styles.css';

export default function Web21Page() {
  return (
    <article className="web21-root">
      <header className="web21-header">
        <div>
          <p className="web21-kicker">MEGAHUB / 21 / Archivo</p>
          <h1 className="web21-title">Resumen Ejecutivo</h1>
          <p className="web21-desc">Espacio modular web21 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web21-grid" aria-label="Ficha técnica">
        <div className="web21-cell">
          <span className="web21-label">Módulo</span>
          <span className="web21-value mono">web21</span>
        </div>
        <div className="web21-cell">
          <span className="web21-label">Categoría</span>
          <span className="web21-value">Archivo</span>
        </div>
        <div className="web21-cell">
          <span className="web21-label">Actualización</span>
          <span className="web21-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web21-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web21/src/index.tsx</code> con
          estilos aislados en <code>./web21/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

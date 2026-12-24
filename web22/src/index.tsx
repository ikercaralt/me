import './styles.css';

export default function Web22Page() {
  return (
    <article className="web22-root">
      <header className="web22-header">
        <div>
          <p className="web22-kicker">MEGAHUB / 22 / Laboratorio</p>
          <h1 className="web22-title">Estudio de Formas</h1>
          <p className="web22-desc">Espacio modular web22 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web22-grid" aria-label="Ficha técnica">
        <div className="web22-cell">
          <span className="web22-label">Módulo</span>
          <span className="web22-value mono">web22</span>
        </div>
        <div className="web22-cell">
          <span className="web22-label">Categoría</span>
          <span className="web22-value">Laboratorio</span>
        </div>
        <div className="web22-cell">
          <span className="web22-label">Actualización</span>
          <span className="web22-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web22-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web22/src/index.tsx</code> con
          estilos aislados en <code>./web22/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

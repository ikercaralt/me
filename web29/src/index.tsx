import './styles.css';

export default function Web29Page() {
  return (
    <article className="web29-root">
      <header className="web29-header">
        <div>
          <p className="web29-kicker">MEGAHUB / 29 / Archivo</p>
          <h1 className="web29-title">Colección Digital</h1>
          <p className="web29-desc">Espacio modular web29 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web29-grid" aria-label="Ficha técnica">
        <div className="web29-cell">
          <span className="web29-label">Módulo</span>
          <span className="web29-value mono">web29</span>
        </div>
        <div className="web29-cell">
          <span className="web29-label">Categoría</span>
          <span className="web29-value">Archivo</span>
        </div>
        <div className="web29-cell">
          <span className="web29-label">Actualización</span>
          <span className="web29-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web29-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web29/src/index.tsx</code> con
          estilos aislados en <code>./web29/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

import './styles.css';

export default function Web40Page() {
  return (
    <article className="web40-root">
      <header className="web40-header">
        <div>
          <p className="web40-kicker">MEGAHUB / 40 / Operaciones</p>
          <h1 className="web40-title">Archivo Maestro</h1>
          <p className="web40-desc">Espacio modular web40 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="draft">
          <span className="status-dot" />
          DRAFT
        </span>
      </header>

      <section className="web40-grid" aria-label="Ficha técnica">
        <div className="web40-cell">
          <span className="web40-label">Módulo</span>
          <span className="web40-value mono">web40</span>
        </div>
        <div className="web40-cell">
          <span className="web40-label">Categoría</span>
          <span className="web40-value">Operaciones</span>
        </div>
        <div className="web40-cell">
          <span className="web40-label">Actualización</span>
          <span className="web40-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web40-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web40/src/index.tsx</code> con
          estilos aislados en <code>./web40/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

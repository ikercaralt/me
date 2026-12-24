import './styles.css';

export default function Web38Page() {
  return (
    <article className="web38-root">
      <header className="web38-header">
        <div>
          <p className="web38-kicker">MEGAHUB / 38 / Laboratorio</p>
          <h1 className="web38-title">Laboratorio de Ideas</h1>
          <p className="web38-desc">Espacio modular web38 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web38-grid" aria-label="Ficha técnica">
        <div className="web38-cell">
          <span className="web38-label">Módulo</span>
          <span className="web38-value mono">web38</span>
        </div>
        <div className="web38-cell">
          <span className="web38-label">Categoría</span>
          <span className="web38-value">Laboratorio</span>
        </div>
        <div className="web38-cell">
          <span className="web38-label">Actualización</span>
          <span className="web38-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web38-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web38/src/index.tsx</code> con
          estilos aislados en <code>./web38/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

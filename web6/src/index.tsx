import './styles.css';

export default function Web6Page() {
  return (
    <article className="web6-root">
      <header className="web6-header">
        <div>
          <p className="web6-kicker">MEGAHUB / 06 / Laboratorio</p>
          <h1 className="web6-title">Calendario Operativo</h1>
          <p className="web6-desc">Espacio modular web6 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web6-grid" aria-label="Ficha técnica">
        <div className="web6-cell">
          <span className="web6-label">Módulo</span>
          <span className="web6-value mono">web6</span>
        </div>
        <div className="web6-cell">
          <span className="web6-label">Categoría</span>
          <span className="web6-value">Laboratorio</span>
        </div>
        <div className="web6-cell">
          <span className="web6-label">Actualización</span>
          <span className="web6-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web6-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web6/src/index.tsx</code> con
          estilos aislados en <code>./web6/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

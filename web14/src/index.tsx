import './styles.css';

export default function Web14Page() {
  return (
    <article className="web14-root">
      <header className="web14-header">
        <div>
          <p className="web14-kicker">MEGAHUB / 14 / Laboratorio</p>
          <h1 className="web14-title">Mapa de Procesos</h1>
          <p className="web14-desc">Espacio modular web14 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web14-grid" aria-label="Ficha técnica">
        <div className="web14-cell">
          <span className="web14-label">Módulo</span>
          <span className="web14-value mono">web14</span>
        </div>
        <div className="web14-cell">
          <span className="web14-label">Categoría</span>
          <span className="web14-value">Laboratorio</span>
        </div>
        <div className="web14-cell">
          <span className="web14-label">Actualización</span>
          <span className="web14-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web14-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web14/src/index.tsx</code> con
          estilos aislados en <code>./web14/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

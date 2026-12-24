import './styles.css';

export default function Web11Page() {
  return (
    <article className="web11-root">
      <header className="web11-header">
        <div>
          <p className="web11-kicker">MEGAHUB / 11 / Datos</p>
          <h1 className="web11-title">Directorio de Activos</h1>
          <p className="web11-desc">Espacio modular web11 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web11-grid" aria-label="Ficha técnica">
        <div className="web11-cell">
          <span className="web11-label">Módulo</span>
          <span className="web11-value mono">web11</span>
        </div>
        <div className="web11-cell">
          <span className="web11-label">Categoría</span>
          <span className="web11-value">Datos</span>
        </div>
        <div className="web11-cell">
          <span className="web11-label">Actualización</span>
          <span className="web11-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web11-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web11/src/index.tsx</code> con
          estilos aislados en <code>./web11/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

import './styles.css';

export default function Web37Page() {
  return (
    <article className="web37-root">
      <header className="web37-header">
        <div>
          <p className="web37-kicker">MEGAHUB / 37 / Archivo</p>
          <h1 className="web37-title">Portal de Recursos</h1>
          <p className="web37-desc">Espacio modular web37 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web37-grid" aria-label="Ficha técnica">
        <div className="web37-cell">
          <span className="web37-label">Módulo</span>
          <span className="web37-value mono">web37</span>
        </div>
        <div className="web37-cell">
          <span className="web37-label">Categoría</span>
          <span className="web37-value">Archivo</span>
        </div>
        <div className="web37-cell">
          <span className="web37-label">Actualización</span>
          <span className="web37-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web37-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web37/src/index.tsx</code> con
          estilos aislados en <code>./web37/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

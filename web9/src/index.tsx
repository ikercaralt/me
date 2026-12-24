import './styles.css';

export default function Web9Page() {
  return (
    <article className="web9-root">
      <header className="web9-header">
        <div>
          <p className="web9-kicker">MEGAHUB / 09 / Sistemas</p>
          <h1 className="web9-title">Base de Conocimiento</h1>
          <p className="web9-desc">Espacio modular web9 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web9-grid" aria-label="Ficha técnica">
        <div className="web9-cell">
          <span className="web9-label">Módulo</span>
          <span className="web9-value mono">web9</span>
        </div>
        <div className="web9-cell">
          <span className="web9-label">Categoría</span>
          <span className="web9-value">Sistemas</span>
        </div>
        <div className="web9-cell">
          <span className="web9-label">Actualización</span>
          <span className="web9-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web9-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web9/src/index.tsx</code> con
          estilos aislados en <code>./web9/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

import './styles.css';

export default function Web33Page() {
  return (
    <article className="web33-root">
      <header className="web33-header">
        <div>
          <p className="web33-kicker">MEGAHUB / 33 / Sistemas</p>
          <h1 className="web33-title">Repositorio Interno</h1>
          <p className="web33-desc">Espacio modular web33 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web33-grid" aria-label="Ficha técnica">
        <div className="web33-cell">
          <span className="web33-label">Módulo</span>
          <span className="web33-value mono">web33</span>
        </div>
        <div className="web33-cell">
          <span className="web33-label">Categoría</span>
          <span className="web33-value">Sistemas</span>
        </div>
        <div className="web33-cell">
          <span className="web33-label">Actualización</span>
          <span className="web33-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web33-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web33/src/index.tsx</code> con
          estilos aislados en <code>./web33/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

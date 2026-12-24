import './styles.css';

export default function Web1Page() {
  return (
    <article className="web1-root">
      <header className="web1-header">
        <div>
          <p className="web1-kicker">MEGAHUB / 01 / Sistemas</p>
          <h1 className="web1-title">Panel Central</h1>
          <p className="web1-desc">
            Espacio modular web1 estructurado dentro del sistema monocromático.
          </p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web1-grid" aria-label="Ficha técnica">
        <div className="web1-cell">
          <span className="web1-label">Módulo</span>
          <span className="web1-value mono">web1</span>
        </div>
        <div className="web1-cell">
          <span className="web1-label">Categoría</span>
          <span className="web1-value">Sistemas</span>
        </div>
        <div className="web1-cell">
          <span className="web1-label">Actualización</span>
          <span className="web1-value mono">2026-01-01</span>
        </div>
      </section>

      <section className="web1-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web1/src/index.tsx</code> con
          estilos aislados en <code>./web1/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

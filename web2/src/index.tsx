import './styles.css';

export default function Web2Page() {
  return (
    <article className="web2-root">
      <header className="web2-header">
        <div>
          <p className="web2-kicker">MEGAHUB / 02 / Editorial</p>
          <h1 className="web2-title">Sistema Tipográfico</h1>
          <p className="web2-desc">Espacio modular web2 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web2-grid" aria-label="Ficha técnica">
        <div className="web2-cell">
          <span className="web2-label">Módulo</span>
          <span className="web2-value mono">web2</span>
        </div>
        <div className="web2-cell">
          <span className="web2-label">Categoría</span>
          <span className="web2-value">Editorial</span>
        </div>
        <div className="web2-cell">
          <span className="web2-label">Actualización</span>
          <span className="web2-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web2-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web2/src/index.tsx</code> con
          estilos aislados en <code>./web2/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

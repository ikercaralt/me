import './styles.css';

export default function Web19Page() {
  return (
    <article className="web19-root">
      <header className="web19-header">
        <div>
          <p className="web19-kicker">MEGAHUB / 19 / Datos</p>
          <h1 className="web19-title">Documento Técnico</h1>
          <p className="web19-desc">Espacio modular web19 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web19-grid" aria-label="Ficha técnica">
        <div className="web19-cell">
          <span className="web19-label">Módulo</span>
          <span className="web19-value mono">web19</span>
        </div>
        <div className="web19-cell">
          <span className="web19-label">Categoría</span>
          <span className="web19-value">Datos</span>
        </div>
        <div className="web19-cell">
          <span className="web19-label">Actualización</span>
          <span className="web19-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web19-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web19/src/index.tsx</code> con
          estilos aislados en <code>./web19/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

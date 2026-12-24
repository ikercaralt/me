import './styles.css';

export default function Web26Page() {
  return (
    <article className="web26-root">
      <header className="web26-header">
        <div>
          <p className="web26-kicker">MEGAHUB / 26 / Editorial</p>
          <h1 className="web26-title">Esquema Modular</h1>
          <p className="web26-desc">Espacio modular web26 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web26-grid" aria-label="Ficha técnica">
        <div className="web26-cell">
          <span className="web26-label">Módulo</span>
          <span className="web26-value mono">web26</span>
        </div>
        <div className="web26-cell">
          <span className="web26-label">Categoría</span>
          <span className="web26-value">Editorial</span>
        </div>
        <div className="web26-cell">
          <span className="web26-label">Actualización</span>
          <span className="web26-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web26-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web26/src/index.tsx</code> con
          estilos aislados en <code>./web26/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

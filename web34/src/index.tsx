import './styles.css';

export default function Web34Page() {
  return (
    <article className="web34-root">
      <header className="web34-header">
        <div>
          <p className="web34-kicker">MEGAHUB / 34 / Editorial</p>
          <h1 className="web34-title">Guía de Estilo</h1>
          <p className="web34-desc">Espacio modular web34 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web34-grid" aria-label="Ficha técnica">
        <div className="web34-cell">
          <span className="web34-label">Módulo</span>
          <span className="web34-value mono">web34</span>
        </div>
        <div className="web34-cell">
          <span className="web34-label">Categoría</span>
          <span className="web34-value">Editorial</span>
        </div>
        <div className="web34-cell">
          <span className="web34-label">Actualización</span>
          <span className="web34-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web34-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web34/src/index.tsx</code> con
          estilos aislados en <code>./web34/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

import './styles.css';

export default function Web5Page() {
  return (
    <article className="web5-root">
      <header className="web5-header">
        <div>
          <p className="web5-kicker">MEGAHUB / 05 / Archivo</p>
          <h1 className="web5-title">Notas Estructuradas</h1>
          <p className="web5-desc">Espacio modular web5 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web5-grid" aria-label="Ficha técnica">
        <div className="web5-cell">
          <span className="web5-label">Módulo</span>
          <span className="web5-value mono">web5</span>
        </div>
        <div className="web5-cell">
          <span className="web5-label">Categoría</span>
          <span className="web5-value">Archivo</span>
        </div>
        <div className="web5-cell">
          <span className="web5-label">Actualización</span>
          <span className="web5-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web5-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web5/src/index.tsx</code> con
          estilos aislados en <code>./web5/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

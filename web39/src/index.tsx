import './styles.css';

export default function Web39Page() {
  return (
    <article className="web39-root">
      <header className="web39-header">
        <div>
          <p className="web39-kicker">MEGAHUB / 39 / Diseño</p>
          <h1 className="web39-title">Síntesis de Datos</h1>
          <p className="web39-desc">Espacio modular web39 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web39-grid" aria-label="Ficha técnica">
        <div className="web39-cell">
          <span className="web39-label">Módulo</span>
          <span className="web39-value mono">web39</span>
        </div>
        <div className="web39-cell">
          <span className="web39-label">Categoría</span>
          <span className="web39-value">Diseño</span>
        </div>
        <div className="web39-cell">
          <span className="web39-label">Actualización</span>
          <span className="web39-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web39-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web39/src/index.tsx</code> con
          estilos aislados en <code>./web39/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

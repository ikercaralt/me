import './styles.css';

export default function Web17Page() {
  return (
    <article className="web17-root">
      <header className="web17-header">
        <div>
          <p className="web17-kicker">MEGAHUB / 17 / Sistemas</p>
          <h1 className="web17-title">Métricas Globales</h1>
          <p className="web17-desc">Espacio modular web17 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="active">
          <span className="status-dot" />
          ACTIVE
        </span>
      </header>

      <section className="web17-grid" aria-label="Ficha técnica">
        <div className="web17-cell">
          <span className="web17-label">Módulo</span>
          <span className="web17-value mono">web17</span>
        </div>
        <div className="web17-cell">
          <span className="web17-label">Categoría</span>
          <span className="web17-value">Sistemas</span>
        </div>
        <div className="web17-cell">
          <span className="web17-label">Actualización</span>
          <span className="web17-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web17-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web17/src/index.tsx</code> con
          estilos aislados en <code>./web17/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}

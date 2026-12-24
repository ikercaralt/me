import './styles.css';

export default function Web3Page() {
  return (
    <article className="web3-root">
      <header className="web3-header">
        <div>
          <p className="web3-kicker">MEGAHUB / 03 / Datos</p>
          <h1 className="web3-title">Archivo Editorial</h1>
          <p className="web3-desc">Espacio modular web3 estructurado dentro del sistema monocromático.</p>
        </div>
        <span className="status-badge" data-status="wip">
          <span className="status-dot" />
          WIP
        </span>
      </header>

      <section className="web3-grid" aria-label="Ficha técnica">
        <div className="web3-cell">
          <span className="web3-label">Módulo</span>
          <span className="web3-value mono">web3</span>
        </div>
        <div className="web3-cell">
          <span className="web3-label">Categoría</span>
          <span className="web3-value">Datos</span>
        </div>
        <div className="web3-cell">
          <span className="web3-label">Actualización</span>
          <span className="web3-value mono">2026-12-24</span>
        </div>
      </section>

      <section className="web3-section">
        <h2>Especificación</h2>
        <p>
          Módulo autónomo cargado bajo demanda desde <code>./web3/src/index.tsx</code> con
          estilos aislados en <code>./web3/src/styles.css</code>.
        </p>
      </section>
    </article>
  );
}
